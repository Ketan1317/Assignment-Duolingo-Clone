"""Learner and per-lesson progression queries."""

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models.course import Lesson, Skill, Unit
from app.models.user import User, UserLessonProgress


class UserRepository:
    """Persistence for learner accounts and sequential lesson progress."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_default_learner(self) -> User | None:
        return self._db.scalar(select(User).where(User.is_default_learner.is_(True)))

    def flush(self) -> None:
        self._db.flush()

    def refresh(self, user: User) -> None:
        self._db.refresh(user)

    def add_xp(self, user: User, amount: int) -> None:
        row = self._db.execute(
            update(User)
            .where(User.id == user.id)
            .values(total_xp=User.total_xp + amount, weekly_xp=User.weekly_xp + amount)
            .returning(User.total_xp, User.weekly_xp)
        ).one()
        self._db.refresh(user, attribute_names=["total_xp", "weekly_xp"])
        if user.total_xp != row.total_xp or user.weekly_xp != row.weekly_xp:
            raise RuntimeError("Learner XP update did not persist consistently.")

    def list_progress_for_user(self, user_id: int) -> list[UserLessonProgress]:
        return list(
            self._db.scalars(select(UserLessonProgress).where(UserLessonProgress.user_id == user_id)).all()
        )

    def furthest_unlocked_chapter(self, user_id: int, course_id: int) -> int:
        return (
            self._db.scalar(
                select(func.max(Unit.order_index))
                .select_from(UserLessonProgress)
                .join(Lesson, Lesson.id == UserLessonProgress.lesson_id)
                .join(Skill, Skill.id == Lesson.skill_id)
                .join(Unit, Unit.id == Skill.unit_id)
                .where(
                    UserLessonProgress.user_id == user_id,
                    UserLessonProgress.status.in_(("available", "completed")),
                    Unit.course_id == course_id,
                )
            )
            or 1
        )

    def list_unlocked_lesson_ids(self, user_id: int) -> list[int]:
        return list(
            self._db.scalars(
                select(UserLessonProgress.lesson_id).where(
                    UserLessonProgress.user_id == user_id,
                    UserLessonProgress.status.in_(["completed", "available"]),
                )
            ).all()
        )

    def claim_legendary_completion(self, user_id: int, lesson_id: int) -> bool:
        result = self._db.execute(
            update(UserLessonProgress)
            .where(
                UserLessonProgress.user_id == user_id,
                UserLessonProgress.lesson_id == lesson_id,
                UserLessonProgress.status == "completed",
                UserLessonProgress.crown_level < 2,
            )
            .values(crown_level=2)
        )
        return result.rowcount == 1

    def get_lesson_progress(self, user_id: int, lesson_id: int) -> UserLessonProgress | None:
        return self._db.scalar(
            select(UserLessonProgress).where(
                UserLessonProgress.user_id == user_id,
                UserLessonProgress.lesson_id == lesson_id,
            )
        )

    def add_lesson_progress(self, progress: UserLessonProgress) -> None:
        self._db.add(progress)
        self._db.flush()

    def count_completed_lessons(self, user_id: int) -> int:
        return int(
            self._db.scalar(
                select(func.count(UserLessonProgress.id)).where(
                    UserLessonProgress.user_id == user_id,
                    UserLessonProgress.status == "completed",
                )
            )
            or 0
        )

    def count_unit_completed_lessons(self, user_id: int, unit_order_index: int) -> int:
        return int(
            self._db.scalar(
                select(func.count(UserLessonProgress.id))
                .join(Lesson, Lesson.id == UserLessonProgress.lesson_id)
                .join(Skill, Skill.id == Lesson.skill_id)
                .join(Unit, Unit.id == Skill.unit_id)
                .where(
                    UserLessonProgress.user_id == user_id,
                    UserLessonProgress.status == "completed",
                    Unit.order_index == unit_order_index,
                )
            )
            or 0
        )

    def count_perfect_completed_lessons(self, user_id: int) -> int:
        return int(
            self._db.scalar(
                select(func.count(UserLessonProgress.id)).where(
                    UserLessonProgress.user_id == user_id,
                    UserLessonProgress.status == "completed",
                    UserLessonProgress.best_accuracy == 100,
                )
            )
            or 0
        )
