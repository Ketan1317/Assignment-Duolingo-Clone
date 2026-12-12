from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

import pytest
from alembic.config import Config
from sqlalchemy import create_engine, func, inspect, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from alembic import command
from app.models.course import Exercise, Lesson, Skill, Unit
from app.models.gamification import LearnerSpeechDailyUsage, SpeechDailyUsage
from app.models.user import User, UserLessonProgress
from app.repositories.course_repo import CourseRepository
from app.repositories.gamification_repo import GamificationRepository
from app.repositories.user_repo import UserRepository
from app.seed import seed_database
from app.services.path_service import PathService

BACKEND = Path(__file__).resolve().parents[1]
HEAD = "e2d8a41d740c"


@pytest.fixture()
def migration_db(tmp_path):
    url = f"sqlite:///{(tmp_path / 'migration.db').as_posix()}"
    config = Config(str(BACKEND / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND / "alembic"))
    config.attributes["database_url"] = url
    engine = create_engine(url)
    try:
        yield config, engine
    finally:
        engine.dispose()


def test_fresh_migrations_and_repeated_seed(migration_db):
    config, engine = migration_db
    command.upgrade(config, "head")
    with engine.connect() as connection:
        assert connection.exec_driver_sql("SELECT version_num FROM alembic_version").scalar_one() == HEAD
        assert connection.exec_driver_sql("PRAGMA foreign_key_check").all() == []

    schema = inspect(engine)
    assert {
        "users",
        "units",
        "lessons",
        "lesson_sessions",
        "exercise_attempts",
        "learner_speech_daily_usage",
        "speech_daily_usage",
    } <= set(schema.get_table_names())
    assert schema.get_pk_constraint("learner_speech_daily_usage")["constrained_columns"] == [
        "user_id",
        "usage_date",
    ]
    assert schema.get_foreign_keys("learner_speech_daily_usage")[0]["referred_table"] == "users"
    assert any(
        index["name"] == "uq_users_single_default" and index["unique"]
        for index in schema.get_indexes("users")
    )
    with Session(engine) as db:
        assert seed_database(db)
        users = db.scalar(select(func.count()).select_from(User))
        assert not seed_database(db)
        for model, count in ((Unit, 35), (Skill, 38), (Lesson, 44), (Exercise, 231), (User, users)):
            assert db.scalar(select(func.count()).select_from(model)) == count
        assert set(db.scalars(select(Exercise.exercise_type))) == {
            "multiple_choice",
            "word_bank",
            "match_pairs",
            "fill_in_blank",
            "type_answer",
            "speaking",
        }
        user = UserRepository(db).get_default_learner()
        assert user is not None
        path = PathService(CourseRepository(db), UserRepository(db)).get_learning_path(user)
        assert [(unit.level, unit.chapter) for unit in path.units] == [
            (level, chapter) for level in range(1, 6) for chapter in range(1, 8)
        ]
        assert path.units[0].completed_lessons == path.units[0].total_lessons == 4
        assert path.units[1].skills[0].lessons[0].status == "available"
        expanded_exercises = db.scalars(
            select(Exercise)
            .join(Lesson)
            .where(Lesson.global_order > 12, Exercise.exercise_type == "word_bank")
        ).all()
        assert len({exercise.prompt_text for exercise in expanded_exercises}) == 32
        db.add(LearnerSpeechDailyUsage(user_id=user.id, usage_date=date(2026, 12, 12), request_count=-1))
        with pytest.raises(IntegrityError):
            db.commit()
        db.rollback()


def test_upgrade_preserves_existing_rows_and_unlocks_extended_course(migration_db, monkeypatch):
    config, engine = migration_db
    command.upgrade(config, "f4a19c2e8b11")
    with engine.begin() as connection:
        connection.exec_driver_sql(
            "INSERT INTO users (username, display_name, avatar_color, is_default_learner, total_xp,"
            " weekly_xp, daily_xp_goal, current_streak, longest_streak, hearts, max_hearts, gems,"
            " league_name, timezone, sound_enabled)"
            " VALUES ('legacy', 'Legacy learner', '#444444', 0, 120, 20, 30, 2, 5, 3, 5, 75,"
            " 'Silver League', 'UTC', 0)"
        )
    command.upgrade(config, "81f63d90b27c")
    with Session(engine) as db, monkeypatch.context() as patch:
        patch.setattr("app.seed.CHAPTER_CONTENT", ())
        assert seed_database(db)
        learner = UserRepository(db).get_default_learner()
        lesson = db.scalar(select(Lesson).where(Lesson.global_order == 12))
        assert learner is not None and lesson is not None
        original_id = lesson.id
        learner_id = learner.id
        progress = db.scalar(select(UserLessonProgress).filter_by(user_id=learner_id, lesson_id=original_id))
        assert progress is not None
        progress.status = "completed"
        db.add(SpeechDailyUsage(usage_date=date(2026, 12, 12), request_count=8))
        db.commit()
    command.upgrade(config, "head")
    with Session(engine) as db:
        assert not seed_database(db)
        existing = db.scalar(select(User).filter_by(username="legacy"))
        assert existing is not None
        assert (existing.total_xp, existing.hearts, existing.gems, existing.sound_enabled) == (
            120,
            3,
            75,
            False,
        )
        assert (
            existing.animations_enabled
            and existing.motivational_messages_enabled
            and existing.listening_exercises_enabled
        )
        assert db.get(Lesson, original_id).global_order == 12
        assert db.get(SpeechDailyUsage, date(2026, 12, 12)).request_count == 8
        assert db.scalar(select(func.count()).select_from(LearnerSpeechDailyUsage)) == 0
        next_lesson = db.scalar(select(Lesson).where(Lesson.global_order == 13))
        assert next_lesson is not None
        repository = UserRepository(db)
        assert repository.get_lesson_progress(learner_id, original_id).status == "completed"
        assert repository.get_lesson_progress(learner_id, next_lesson.id).status == "available"


def test_concurrent_speech_reservations_stop_at_limit(migration_db):
    config, engine = migration_db
    command.upgrade(config, "head")
    today = date(2026, 12, 12)
    with Session(engine) as db:
        seed_database(db)
        user_ids = db.scalars(select(User.id).order_by(User.id).limit(2)).all()

    def reserve(user_id: int) -> bool:
        with Session(engine) as db:
            repo = GamificationRepository(db)
            if repo.reserve_learner_speech_usage(user_id, today, 3) is None:
                return False
            if repo.reserve_daily_speech_usage(today, 5) is None:
                return False
            db.commit()
            return True

    with ThreadPoolExecutor(max_workers=8) as executor:
        assert sum(executor.map(reserve, list(user_ids) * 8)) == 5
    with Session(engine) as db:
        assert db.get(SpeechDailyUsage, today).request_count == 5
        counts = db.scalars(select(LearnerSpeechDailyUsage.request_count)).all()
        assert sorted(counts) == [2, 3]
