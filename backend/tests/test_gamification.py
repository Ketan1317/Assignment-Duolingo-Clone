from datetime import date, datetime, timedelta

import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.clock import OffsetClock
from app.core.config import Settings, settings
from app.core.dependencies import get_clock
from app.main import app
from app.models.gamification import Achievement, DailyActivity
from app.models.user import User
from app.repositories.leaderboard_repo import LeaderboardRepository
from app.services.hearts_service import regenerate_hearts_pure
from app.services.lesson_service import xp_for_attempt
from app.services.streak_service import next_streak_state


def test_profile_lists_four_active_achievements_with_legacy_badges_present(client, db_session):
    legacy = Achievement(
        code="xp_500",
        title="Sage",
        description="Earn 500 total XP",
        category="xp",
        target_value=500,
        badge_color="#CE82FF",
    )
    db_session.add(legacy)
    db_session.commit()

    response = client.get("/api/profile")
    assert response.status_code == 200
    learner = db_session.get(User, response.json()["user"]["id"])
    assert learner is not None
    assert response.json()["joined_on"] == learner.created_at.date().isoformat()
    badges = response.json()["achievements"]
    assert len(badges) == 4
    assert {badge["code"] for badge in badges} == {"streak_7", "xp_100", "unit_1_master", "perfect_lesson"}
    assert next(badge for badge in badges if badge["code"] == "xp_100")["unlocked"]
    assert db_session.get(Achievement, legacy.id) is not None


def test_pure_heart_regeneration_and_streak_and_xp_rules():
    now = datetime(2026, 12, 12, 12, 0, 0)
    # 65 minutes elapsed with 30m interval -> +2 hearts
    hearts, anchor, next_at = regenerate_hearts_pure(2, 5, now - timedelta(minutes=65), now, regen_minutes=30)
    assert hearts == 4
    assert anchor == now - timedelta(minutes=5)
    assert next_at == now + timedelta(minutes=25)

    # Same day streak stays identical
    assert next_streak_state(5, 10, date(2026, 12, 12), date(2026, 12, 12)) == (
        5,
        10,
        date(2026, 12, 12),
        False,
    )
    # Consecutive day increments
    assert next_streak_state(5, 5, date(2026, 12, 11), date(2026, 12, 12)) == (6, 6, date(2026, 12, 12), True)
    # Gap resets to 1
    assert next_streak_state(5, 10, date(2026, 12, 9), date(2026, 12, 12)) == (
        1,
        10,
        date(2026, 12, 12),
        True,
    )

    assert xp_for_attempt(15, is_practice_mode=False, timed=False, incorrect_count=0) == (15, 5)
    assert xp_for_attempt(15, is_practice_mode=True, timed=True, incorrect_count=0) == (20, 5)


def test_production_cors_requires_a_public_https_origin():
    Settings(environment="production", cors_origins="https://app.example.com")
    for origin in (
        "http://app.example.com",
        "https://localhost:3000",
        "https://192.168.1.10",
        "https://app.example.com:invalid",
        "*",
    ):
        with pytest.raises(ValueError):
            Settings(environment="production", cors_origins=origin)


def test_database_allows_only_one_default_learner(db_session):
    duplicate = User(
        username="second_default",
        display_name="Second Default",
        is_default_learner=True,
    )
    db_session.add(duplicate)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    defaults = db_session.scalars(select(User).where(User.is_default_learner.is_(True))).all()
    assert len(defaults) == 1


def test_health_and_settings(client):
    h = client.get("/health")
    assert h.status_code == 200
    assert h.json()["course_count"] == 1

    upd = client.patch(
        "/api/me/settings",
        json={
            "daily_xp_goal": 30,
            "sound_enabled": False,
            "animations_enabled": False,
            "motivational_messages_enabled": False,
            "listening_exercises_enabled": False,
        },
    )
    assert upd.status_code == 200
    assert upd.json()["daily_xp_goal"] == 30
    assert upd.json()["sound_enabled"] is False
    assert upd.json()["animations_enabled"] is False
    assert upd.json()["motivational_messages_enabled"] is False
    assert upd.json()["listening_exercises_enabled"] is False
    assert client.get("/api/me").json()["animations_enabled"] is False


def test_listening_preference_blocks_new_listening_sessions(client):
    settings_response = client.patch(
        "/api/me/settings",
        json={"listening_exercises_enabled": False},
    )
    assert settings_response.status_code == 200

    start = client.post("/api/listening/attempts")
    assert start.status_code == 422
    assert start.json()["error"]["code"] == "VALIDATION_ERROR"


def test_gem_refill_and_insufficient_gems(client, db_session):
    from sqlalchemy import select

    from app.models.user import User

    me = client.get("/api/me").json()
    assert me["hearts"] == 4
    assert me["gems"] == 250

    practice_refill = client.post("/api/hearts/refill", json={"method": "practice"})
    assert practice_refill.status_code == 409
    assert practice_refill.json()["error"]["code"] == "PRACTICE_REQUIRED"
    assert client.get("/api/me").json()["hearts"] == 4

    refill = client.post("/api/hearts/refill", json={"method": "gems"})
    assert refill.status_code == 200
    assert refill.json()["hearts"] == 5
    assert refill.json()["gems"] == 200

    # When already full -> 422 VALIDATION_ERROR
    already_full = client.post("/api/hearts/refill", json={"method": "gems"})
    assert already_full.status_code == 422
    assert already_full.json()["error"]["code"] == "VALIDATION_ERROR"

    # Drop hearts below max and gems below 50 -> 409 INSUFFICIENT_GEMS
    learner = db_session.scalar(select(User).where(User.is_default_learner.is_(True)))
    assert learner is not None
    learner.hearts = 3
    learner.gems = 10
    db_session.commit()

    insufficient = client.post("/api/hearts/refill", json={"method": "gems"})
    assert insufficient.status_code == 409
    assert insufficient.json()["error"]["code"] == "INSUFFICIENT_GEMS"


def test_leaderboard_rolling_weekly_aggregation_and_pagination(client, db_session):
    repo = LeaderboardRepository(db_session)
    rows, total = repo.list_league_rankings(
        "Silver League", week_start_date=date(2000, 1, 1), limit=5, offset=0
    )
    assert total == 10
    assert len(rows) == 5
    assert rows[0][0].username == "elena_v"

    lb = client.get("/api/leaderboard?limit=4&offset=2")
    assert lb.status_code == 200
    data = lb.json()
    assert data["total_entries"] == 10
    assert len(data["entries"]) == 4
    assert data["entries"][0]["rank"] == 3


def test_timed_practice_and_validation_error_envelope(client, db_session):
    from tests.test_lesson_lifecycle import _solve_payload

    bad = client.post("/api/lessons/3/attempts")
    assert bad.status_code == 200
    bad_ans = client.post(
        f"/api/attempts/{bad.json()['session_id']}/answers",
        json={"exercise_id": 1, "answer": {"type": "unknown_type"}, "idempotency_key": "x"},
    )
    assert bad_ans.status_code == 422
    assert bad_ans.json()["error"]["code"] == "VALIDATION_ERROR"

    prac = client.post("/api/practice/attempts?timed=true")
    assert prac.status_code == 200
    pdata = prac.json()
    assert pdata["time_limit_seconds"] == 60
    for ex in pdata["exercises"]:
        client.post(
            f"/api/attempts/{pdata['session_id']}/answers",
            json={
                "exercise_id": ex["id"],
                "answer": _solve_payload(db_session, ex),
                "idempotency_key": f"timed-key-{ex['id']}",
            },
        )
    comp = client.post(f"/api/attempts/{pdata['session_id']}/complete?timed=true").json()
    assert comp["xp_earned"] == 25  # 20 timed blitz + 5 perfect bonus


def test_dev_clock_blocked_in_production(client):
    prev_env = settings.environment
    settings.environment = "production"
    try:
        res = client.post("/api/dev/clock", json={"offset_days": 1})
        assert res.status_code == 403
        assert res.json()["error"]["code"] == "DEV_ONLY_DISABLED"
    finally:
        settings.environment = prev_env


def test_cors_allows_any_localhost_dev_port(client):
    resp = client.options(
        "/api/me",
        headers={
            "Origin": "http://localhost:3001",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == "http://localhost:3001"


def test_league_rollover_promotes_once_and_excludes_prior_week_xp(client, db_session):
    from sqlalchemy import select

    app.dependency_overrides[get_clock] = lambda: OffsetClock(base_utc=datetime(2030, 1, 6, 12))
    assert client.get("/api/leaderboard").json()["resets_in_days"] == 7
    learner = db_session.scalar(select(User).where(User.is_default_learner))
    assert learner is not None
    db_session.add(
        DailyActivity(
            user_id=learner.id,
            activity_date=date(2030, 1, 7),
            xp_earned=100,
            lessons_completed=1,
            best_accuracy=100,
            goal_met=True,
        )
    )
    db_session.commit()

    app.dependency_overrides[get_clock] = lambda: OffsetClock(base_utc=datetime(2030, 1, 13, 12))
    first = client.get("/api/leaderboard").json()
    assert first["league_name"] == "Gold League"
    assert first["current_user_rank"] == 1
    assert first["entries"][0]["weekly_xp"] == 0
    assert client.get("/api/leaderboard").json() == first
    assert client.get("/api/me").json()["weekly_xp"] == 0


def test_avatar_update_persistence_and_validation(client):
    initial = client.get("/api/me")
    assert initial.status_code == 200
    assert initial.json()["avatar_config"] is None

    payload = {
        "skin_tone": "#8B5138",
        "body": "broad",
        "eye_color": "#1899D5",
        "expression": "grin",
        "hair_color": "#1E1E24",
        "hairstyle": "curly_tuft" if False else "tuft",
        "glasses_color": "#1859B8",
        "glasses": "thick_square",
        "facial_hair_color": "#1E1E24",
        "facial_hair": "mustache",
        "headwear_color": "#58CC02",
        "headwear": "duo_cap",
        "clothing_color": "#CE82FF",
        "background_color": "#D44D89",
    }
    res = client.patch("/api/me/avatar", json=payload)
    assert res.status_code == 200
    assert res.json()["avatar_config"] == payload

    profile_res = client.get("/api/profile")
    assert profile_res.status_code == 200
    assert profile_res.json()["user"]["avatar_config"] == payload

    board_res = client.get("/api/leaderboard")
    assert board_res.status_code == 200
    me_entry = next(entry for entry in board_res.json()["entries"] if entry["is_current_user"])
    assert me_entry["avatar_config"] == payload

    bad_color = client.patch("/api/me/avatar", json={**payload, "skin_tone": "not-hex"})
    assert bad_color.status_code == 422

    bad_style = client.patch("/api/me/avatar", json={**payload, "headwear": "crown_hack"})
    assert bad_style.status_code == 422
