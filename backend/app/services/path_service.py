from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.course import Course, Skill, Unit
from app.models.user import User, UserLessonProgress
from app.schemas.path import LearningPathResponse, LessonNodeOut, SkillPathOut, UnitPathOut


def get_learning_path(db: Session, user: User) -> LearningPathResponse:
    course = db.scalar(
        select(Course)
        .where(Course.id == user.active_course_id)
        .options(
            selectinload(Course.units)
            .selectinload(Unit.skills)
            .selectinload(Skill.lessons)
        )
    )
    if not course:
        raise HTTPException(status_code=404, detail="Active course not found")

    progress_rows = db.scalars(
        select(UserLessonProgress).where(UserLessonProgress.user_id == user.id)
    ).all()
    progress_by_lesson = {row.lesson_id: row for row in progress_rows}

    units_out: list[UnitPathOut] = []
    for unit in sorted(course.units, key=lambda u: u.order_index):
        unit_completed = 0
        unit_total = 0
        skills_out: list[SkillPathOut] = []

        for skill in sorted(unit.skills, key=lambda s: s.order_index):
            skill_completed = 0
            skill_lessons = sorted(skill.lessons, key=lambda l: l.order_index)
            lessons_out: list[LessonNodeOut] = []

            for lesson in skill_lessons:
                prog = progress_by_lesson.get(lesson.id)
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
                        lesson_type=lesson.lesson_type,  # type: ignore[arg-type]
                        xp_reward=lesson.xp_reward,
                        status=status,  # type: ignore[arg-type]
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
        units=units_out,
    )
