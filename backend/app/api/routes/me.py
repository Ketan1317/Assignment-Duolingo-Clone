from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.user import UserSettingsUpdate, UserSummary
from app.services.gamification_service import build_user_summary, get_default_learner

router = APIRouter(prefix="/api/me", tags=["user"])


@router.get("", response_model=UserSummary)
def get_me(db: Session = Depends(get_db)) -> UserSummary:
    user = get_default_learner(db)
    summary = build_user_summary(db, user)
    db.commit()
    return summary


@router.patch("/settings", response_model=UserSummary)
def update_settings(payload: UserSettingsUpdate, db: Session = Depends(get_db)) -> UserSummary:
    user = get_default_learner(db)
    if payload.daily_xp_goal is not None:
        user.daily_xp_goal = payload.daily_xp_goal
    if payload.sound_enabled is not None:
        user.sound_enabled = payload.sound_enabled
    if payload.timezone is not None:
        user.timezone = payload.timezone
    db.commit()
    db.refresh(user)
    return build_user_summary(db, user)
