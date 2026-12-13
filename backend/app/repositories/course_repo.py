"""Course, unit, skill, lesson, and exercise persistence queries."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.course import Course, Exercise, Lesson, Skill, Unit


class CourseRepository:
    """Read-only curriculum queries using explicit eager loading to avoid N+1."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def count_courses(self) -> int:
        return int(self._db.scalar(select(func.count(Course.id))) or 0)

    def count_lessons(self) -> int:
        return int(self._db.scalar(select(func.count(Lesson.id))) or 0)

    def get_course_tree(self, course_id: int) -> Course | None:
        """Load full unit -> skill -> lesson hierarchy (excluding exercises for speed)."""
        return self._db.scalar(
            select(Course)
            .where(Course.id == course_id)
            .options(selectinload(Course.units).selectinload(Unit.skills).selectinload(Skill.lessons))
        )

    def get_lesson_with_exercises(self, lesson_id: int) -> Lesson | None:
        return self._db.scalar(
            select(Lesson)
            .where(Lesson.id == lesson_id)
            .options(
                joinedload(Lesson.skill).joinedload(Skill.unit),
                selectinload(Lesson.exercises.and_(Exercise.is_listening_practice.is_(False))).selectinload(
                    Exercise.options
                ),
            )
            .execution_options(populate_existing=True)
        )

    def list_skill_lesson_ids(self, skill_id: int) -> list[int]:
        return list(
            self._db.scalars(
                select(Lesson.id).where(Lesson.skill_id == skill_id).order_by(Lesson.order_index)
            )
        )

    def get_lesson_by_id(self, lesson_id: int) -> Lesson | None:
        return self._db.scalar(select(Lesson).where(Lesson.id == lesson_id))

    def get_first_lesson(self) -> Lesson | None:
        return self._db.scalar(select(Lesson).order_by(Lesson.global_order).limit(1))

    def get_next_lesson(self, global_order: int) -> Lesson | None:
        return self._db.scalar(select(Lesson).where(Lesson.global_order == global_order + 1))

    def list_exercises_for_lessons(self, lesson_ids: list[int]) -> list[Exercise]:
        if not lesson_ids:
            return []
        return list(
            self._db.scalars(
                select(Exercise)
                .where(Exercise.lesson_id.in_(lesson_ids), Exercise.is_listening_practice.is_(False))
                .options(selectinload(Exercise.options))
            ).all()
        )

    def list_listening_exercises(self) -> list[Exercise]:
        return list(
            self._db.scalars(
                select(Exercise)
                .where(Exercise.is_listening_practice.is_(True))
                .options(selectinload(Exercise.options))
            )
        )

    def list_exercises_by_ids(self, exercise_ids: list[int]) -> list[Exercise]:
        if not exercise_ids:
            return []
        return list(
            self._db.scalars(
                select(Exercise).where(Exercise.id.in_(exercise_ids)).options(selectinload(Exercise.options))
            ).all()
        )

    def get_exercise_with_options(self, exercise_id: int) -> Exercise | None:
        stmt = select(Exercise).where(Exercise.id == exercise_id).options(joinedload(Exercise.options))
        return self._db.scalars(stmt).unique().one_or_none()

    def get_course_language_for_exercise(self, exercise_id: int) -> tuple[str | None, str | None]:
        """Resolve (flag_code, target_language) for the course owning an exercise."""
        row = self._db.execute(
            select(Course.flag_code, Course.target_language)
            .join(Unit, Unit.course_id == Course.id)
            .join(Skill, Skill.unit_id == Unit.id)
            .join(Lesson, Lesson.skill_id == Skill.id)
            .join(Exercise, Exercise.lesson_id == Lesson.id)
            .where(Exercise.id == exercise_id)
        ).first()
        if not row:
            return (None, None)
        return (row[0], row[1])
