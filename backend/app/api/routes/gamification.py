from datetime import timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.course import Lesson
from app.models.gamification import DailyActivity
from app.models.user import UserLessonProgress
from app.schemas.gamification import (
    DailyHistoryPoint,
    HeartRefillRequest,
    HeartRefillResponse,
    LeaderboardResponse,
    ProfileResponse,
    SimulateDayRequest,
)
from app.schemas.user import UserSummary
from app.services.achievement_service import list_user_achievements
from app.services.gamification_service import (
    build_user_summary,
    get_default_learner,
    get_learner_local_date,
    refill_hearts_with_gems,
    regenerate_hearts_if_due,
    simulate_next_day,
)
from app.services.leaderboard_service import get_leaderboard

router = APIRouter(prefix="/api", tags=["gamification"])


@router.post("/hearts/refill", response_model=HeartRefillResponse)
def refill_hearts_route(payload: HeartRefillRequest, db: Session = Depends(get_db)) -> HeartRefillResponse:
    user = get_default_learner(db)
    if payload.method == "gems":
        user = refill_hearts_with_gems(db, user, gem_cost=50)
    else:
        regenerate_hearts_if_due(db, user)
        user.hearts = min(user.max_hearts, user.hearts + 1)
        if user.hearts >= user.max_hearts:
            user.last_heart_lost_at = None
        db.commit()
        db.refresh(user)

    next_heart_at = regenerate_hearts_if_due(db, user)
    return HeartRefillResponse(
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        gems=user.gems,
        next_heart_at=next_heart_at,
    )


@router.get("/leaderboard", response_model=LeaderboardResponse)
def get_leaderboard_route(db: Session = Depends(get_db)) -> LeaderboardResponse:
    user = get_default_learner(db)
    return get_leaderboard(db, user)


@router.get("/profile", response_model=ProfileResponse)
def get_profile_route(db: Session = Depends(get_db)) -> ProfileResponse:
    user = get_default_learner(db)
    summary = build_user_summary(db, user)
    lessons_completed = db.scalar(
        select(func.count(UserLessonProgress.id)).where(
            UserLessonProgress.user_id == user.id,
            UserLessonProgress.status == "completed",
        )
    ) or 0
    total_lessons = db.scalar(select(func.count(Lesson.id))) or 0

    today = get_learner_local_date(user)
    start_day = today - timedelta(days=6)
    rows = db.scalars(
        select(DailyActivity)
        .where(DailyActivity.user_id == user.id, DailyActivity.activity_date >= start_day)
        .order_by(DailyActivity.activity_date)
    ).all()
    by_date = {r.activity_date: r for r in rows}

    history: list[DailyHistoryPoint] = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        row = by_date.get(day)
        history.append(
            DailyHistoryPoint(
                activity_date=day,
                xp_earned=row.xp_earned if row else 0,
                lessons_completed=row.lessons_completed if row else 0,
                goal_met=bool(row and row.goal_met),
            )
        )

    achievements = list_user_achievements(db, user)
    db.commit()
    return ProfileResponse(
        user=summary,
        lessons_completed=lessons_completed,
        total_lessons=total_lessons,
        weekly_history=history,
        achievements=achievements,
    )


@router.post("/dev/simulate-day", response_model=UserSummary)
def simulate_day_route(payload: SimulateDayRequest, db: Session = Depends(get_db)) -> UserSummary:
    user = get_default_learner(db)
    user = simulate_next_day(db, user, offset_days=payload.offset_days)
    return build_user_summary(db, user)
