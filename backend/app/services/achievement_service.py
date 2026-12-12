from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.course import Lesson, Skill, Unit
from app.models.gamification import Achievement, UserAchievement
from app.models.user import User, UserLessonProgress
from app.schemas.gamification import AchievementItem
from app.services.gamification_service import utc_now


def evaluate_achievements(db: Session, user: User, is_perfect_lesson: bool = False) -> list[str]:
    """Evaluate all badge conditions and return titles of newly unlocked achievements."""
    completed_lessons = db.scalar(
        select(func.count(UserLessonProgress.id)).where(
            UserLessonProgress.user_id == user.id,
            UserLessonProgress.status == "completed",
        )
    ) or 0

    unit1_completed = db.scalar(
        select(func.count(UserLessonProgress.id))
        .join(Lesson, Lesson.id == UserLessonProgress.lesson_id)
        .join(Skill, Skill.id == Lesson.skill_id)
        .join(Unit, Unit.id == Skill.unit_id)
        .where(
            UserLessonProgress.user_id == user.id,
            UserLessonProgress.status == "completed",
            Unit.order_index == 1,
        )
    ) or 0

    perfect_lessons_count = db.scalar(
        select(func.count(UserLessonProgress.id)).where(
            UserLessonProgress.user_id == user.id,
            UserLessonProgress.status == "completed",
            UserLessonProgress.best_accuracy == 100,
        )
    ) or 0
    if is_perfect_lesson and perfect_lessons_count == 0:
        perfect_lessons_count = 1

    metric_map = {
        "first_lesson": completed_lessons,
        "xp_100": user.total_xp,
        "streak_7": user.longest_streak,
        "xp_500": user.total_xp,
        "unit_1_master": unit1_completed,
        "perfect_lesson": perfect_lessons_count,
    }

    achievements = db.scalars(select(Achievement).order_by(Achievement.id)).all()
    existing_map = {
        ua.achievement_id: ua
        for ua in db.scalars(select(UserAchievement).where(UserAchievement.user_id == user.id)).all()
    }

    newly_unlocked: list[str] = []
    now = utc_now()
    for ach in achievements:
        progress_val = min(metric_map.get(ach.code, 0), ach.target_value)
        ua = existing_map.get(ach.id)
        if not ua:
            ua = UserAchievement(user_id=user.id, achievement_id=ach.id, progress_value=progress_val)
            db.add(ua)
        else:
            ua.progress_value = max(ua.progress_value, progress_val)

        if ua.unlocked_at is None and ua.progress_value >= ach.target_value:
            ua.unlocked_at = now
            newly_unlocked.append(ach.title)

    db.flush()
    return newly_unlocked


def list_user_achievements(db: Session, user: User) -> list[AchievementItem]:
    rows = db.execute(
        select(Achievement, UserAchievement)
        .outerjoin(
            UserAchievement,
            (UserAchievement.achievement_id == Achievement.id) & (UserAchievement.user_id == user.id),
        )
        .order_by(Achievement.id)
    ).all()

    return [
        AchievementItem(
            code=ach.code,
            title=ach.title,
            description=ach.description,
            category=ach.category,
            target_value=ach.target_value,
            progress_value=ua.progress_value if ua else 0,
            badge_color=ach.badge_color,
            unlocked=bool(ua and ua.unlocked_at is not None),
            unlocked_at=ua.unlocked_at if ua else None,
        )
        for ach, ua in rows
    ]
