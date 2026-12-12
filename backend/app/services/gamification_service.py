from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.gamification import DailyActivity, XpTransaction
from app.models.user import User
from app.schemas.user import UserSummary


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def get_learner_local_date(user: User, now_utc: datetime | None = None) -> date:
    now = (now_utc or utc_now()).replace(tzinfo=timezone.utc)
    try:
        tz = ZoneInfo(user.timezone or "UTC")
    except ZoneInfoNotFoundError:
        tz = timezone.utc
    return now.astimezone(tz).date()


def regenerate_hearts_if_due(db: Session, user: User, now: datetime | None = None) -> datetime | None:
    """Lazily regenerate +1 heart per configured interval since last_heart_lost_at."""
    current = now or utc_now()
    interval = timedelta(minutes=settings.heart_regen_minutes)

    if user.hearts >= user.max_hearts:
        if user.last_heart_lost_at is not None:
            user.last_heart_lost_at = None
            db.flush()
        return None

    if user.last_heart_lost_at is None:
        user.last_heart_lost_at = current
        db.flush()
        return current + interval

    elapsed = current - user.last_heart_lost_at
    gained = int(elapsed // interval)
    if gained > 0:
        user.hearts = min(user.max_hearts, user.hearts + gained)
        if user.hearts >= user.max_hearts:
            user.last_heart_lost_at = None
            db.flush()
            return None
        user.last_heart_lost_at = user.last_heart_lost_at + (interval * gained)
        db.flush()

    return user.last_heart_lost_at + interval


def get_default_learner(db: Session) -> User:
    user = db.scalar(select(User).where(User.is_default_learner.is_(True)))
    if not user:
        raise HTTPException(status_code=404, detail="Default learner not found; seed database first")
    return user


def build_user_summary(db: Session, user: User) -> UserSummary:
    next_heart_at = regenerate_hearts_if_due(db, user)
    today = get_learner_local_date(user)
    daily = db.scalar(
        select(DailyActivity).where(DailyActivity.user_id == user.id, DailyActivity.activity_date == today)
    )
    daily_xp = daily.xp_earned if daily else 0
    return UserSummary(
        id=user.id,
        username=user.username,
        display_name=user.display_name,
        avatar_color=user.avatar_color,
        total_xp=user.total_xp,
        weekly_xp=user.weekly_xp,
        daily_xp_goal=user.daily_xp_goal,
        daily_xp_earned=daily_xp,
        daily_goal_met=daily_xp >= user.daily_xp_goal,
        daily_lessons_completed=daily.lessons_completed if daily else 0,
        daily_best_accuracy=daily.best_accuracy if daily else 0,
        current_streak=user.current_streak,
        longest_streak=user.longest_streak,
        last_activity_date=user.last_activity_date,
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        next_heart_at=next_heart_at,
        gems=user.gems,
        league_name=user.league_name,
        timezone=user.timezone,
        sound_enabled=user.sound_enabled,
    )


def record_xp_and_streak(
    db: Session,
    user: User,
    session_id: str,
    base_xp: int,
    perfect_bonus: int,
    accuracy_percent: int,
    count_lesson_for_streak: bool = True,
) -> tuple[bool, int, bool]:
    """Atomically record XP transactions, daily activity, and streak state."""
    today = get_learner_local_date(user)

    existing_tx = db.scalar(
        select(XpTransaction).where(
            XpTransaction.session_id == session_id,
            XpTransaction.source == "lesson_complete",
        )
    )
    if existing_tx:
        daily = db.scalar(
            select(DailyActivity).where(DailyActivity.user_id == user.id, DailyActivity.activity_date == today)
        )
        return False, daily.xp_earned if daily else 0, bool(daily and daily.goal_met)

    total_award = base_xp + perfect_bonus
    db.add(XpTransaction(user_id=user.id, session_id=session_id, amount=base_xp, source="lesson_complete"))
    if perfect_bonus > 0:
        db.add(XpTransaction(user_id=user.id, session_id=session_id, amount=perfect_bonus, source="perfect_bonus"))

    user.total_xp += total_award
    user.weekly_xp += total_award

    daily = db.scalar(
        select(DailyActivity).where(DailyActivity.user_id == user.id, DailyActivity.activity_date == today)
    )
    if not daily:
        daily = DailyActivity(
            user_id=user.id,
            activity_date=today,
            xp_earned=0,
            lessons_completed=0,
            best_accuracy=0,
            goal_met=False,
        )
        db.add(daily)

    daily.xp_earned += total_award
    daily.lessons_completed += 1
    daily.best_accuracy = max(daily.best_accuracy, accuracy_percent)
    daily.goal_met = daily.xp_earned >= user.daily_xp_goal

    streak_incremented = False
    if count_lesson_for_streak:
        if user.last_activity_date is None:
            user.current_streak = 1
            user.longest_streak = max(user.longest_streak, 1)
            user.last_activity_date = today
            streak_incremented = True
        elif user.last_activity_date == today:
            streak_incremented = False
        elif (today - user.last_activity_date).days == 1:
            user.current_streak += 1
            user.longest_streak = max(user.longest_streak, user.current_streak)
            user.last_activity_date = today
            streak_incremented = True
        else:
            user.current_streak = 1
            user.longest_streak = max(user.longest_streak, 1)
            user.last_activity_date = today
            streak_incremented = True

    db.flush()
    return streak_incremented, daily.xp_earned, daily.goal_met


def refill_hearts_with_gems(db: Session, user: User, gem_cost: int = 50) -> User:
    regenerate_hearts_if_due(db, user)
    if user.hearts >= user.max_hearts:
        raise HTTPException(status_code=400, detail="Hearts are already full")
    if user.gems < gem_cost:
        raise HTTPException(status_code=409, detail="Not enough gems to refill hearts")
    user.gems -= gem_cost
    user.hearts = user.max_hearts
    user.last_heart_lost_at = None
    db.commit()
    db.refresh(user)
    return user


def simulate_next_day(db: Session, user: User, offset_days: int = 1) -> User:
    """Shift historical activity dates backwards so evaluators can verify daily streak transitions."""
    delta = timedelta(days=offset_days)
    if user.last_activity_date is not None:
        user.last_activity_date = user.last_activity_date - delta

    rows = db.scalars(select(DailyActivity).where(DailyActivity.user_id == user.id)).all()
    for row in rows:
        row.activity_date = row.activity_date - delta

    db.commit()
    db.refresh(user)
    return user
