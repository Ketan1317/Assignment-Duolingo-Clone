"""Learning path hierarchy, progression state, and skill crown calculation."""

from typing import cast

from sqlalchemy.exc import SQLAlchemyError

from app.core.constants import CHAPTERS_PER_LEVEL
from app.core.errors import DatabaseUnavailableError, NotFoundError
from app.models.user import User
from app.repositories.course_repo import CourseRepository
from app.repositories.user_repo import UserRepository
from app.schemas.common import HealthResponse
from app.schemas.lesson import LessonType
from app.schemas.path import (
    LearningPathResponse,
    LessonNodeOut,
    LessonNodeStatus,
    SkillPathOut,
    UnitPathOut,
)


class PathService:
    """Computes locked/available/completed lesson and skill states for the active course."""

    def __init__(self, course_repo: CourseRepository, user_repo: UserRepository) -> None:
        self._course_repo = course_repo
        self._user_repo = user_repo

    def course_health(self) -> HealthResponse:
        try:
            count = self._course_repo.count_courses()
        except SQLAlchemyError as exc:
            raise DatabaseUnavailableError() from exc
        return HealthResponse(status="ok", db="connected", course_count=count)

    def get_learning_path(self, user: User) -> LearningPathResponse:
        if user.active_course_id is None:
            raise NotFoundError("No active course configured for learner.")

        course = self._course_repo.get_course_tree(user.active_course_id)
        if not course:
            raise NotFoundError("Active course not found.")

        progress_rows = self._user_repo.list_progress_for_user(user.id)
        progress_by_lesson = {row.lesson_id: row for row in progress_rows}

        units_out: list[UnitPathOut] = []
        furthest_unlocked_chapter = 1
        for unit in sorted(course.units, key=lambda u: u.order_index):
            unit_completed = 0
            unit_total = 0
            skills_out: list[SkillPathOut] = []

            for skill in sorted(unit.skills, key=lambda s: s.order_index):
                skill_completed = 0
                skill_lessons = sorted(skill.lessons, key=lambda lesson: lesson.order_index)
                lessons_out: list[LessonNodeOut] = []

                for lesson in skill_lessons:
                    prog = progress_by_lesson.get(lesson.id)
                    if prog and prog.status in ("available", "completed"):
                        furthest_unlocked_chapter = unit.order_index
                    status = prog.status if prog else ("available" if lesson.global_order == 1 else "locked")
                    if status == "completed":
                        skill_completed += 1
                    lessons_out.append(
                        LessonNodeOut(
                            id=lesson.id,
                            skill_id=skill.id,
                            order_index=lesson.order_index,
                            global_order=lesson.global_order,
                            title=lesson.title,
                            lesson_type=cast(LessonType, lesson.lesson_type),
                            xp_reward=lesson.xp_reward,
                            status=cast(LessonNodeStatus, status),
                            best_accuracy=prog.best_accuracy if prog else 0,
                            crown_level=prog.crown_level if prog else 0,
                        )
                    )

                skill_total = len(skill_lessons)
                unit_completed += skill_completed
                unit_total += skill_total
                skills_out.append(
                    SkillPathOut(
                        id=skill.id,
                        order_index=skill.order_index,
                        title=skill.title,
                        icon_name=skill.icon_name,
                        guidebook_tip=skill.guidebook_tip,
                        completed_lessons=skill_completed,
                        total_lessons=skill_total,
                        progress_percent=round((skill_completed / skill_total) * 100) if skill_total else 0,
                        crown_level=1 if skill_total > 0 and skill_completed == skill_total else 0,
                        lessons=lessons_out,
                    )
                )

            units_out.append(
                UnitPathOut(
                    id=unit.id,
                    order_index=unit.order_index,
                    level=(unit.order_index - 1) // CHAPTERS_PER_LEVEL + 1,
                    chapter=(unit.order_index - 1) % CHAPTERS_PER_LEVEL + 1,
                    title=unit.title,
                    subtitle=unit.subtitle,
                    theme_color=unit.theme_color,
                    shadow_color=unit.shadow_color,
                    completed_lessons=unit_completed,
                    total_lessons=unit_total,
                    progress_percent=round((unit_completed / unit_total) * 100) if unit_total else 0,
                    skills=skills_out,
                )
            )

        return LearningPathResponse(
            course_id=course.id,
            course_code=course.code,
            course_title=course.title,
            flag_code=course.flag_code,
            current_level=(furthest_unlocked_chapter - 1) // CHAPTERS_PER_LEVEL + 1,
            units=units_out,
        )
