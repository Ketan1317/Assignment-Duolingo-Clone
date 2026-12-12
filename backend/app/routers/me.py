from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_learner, get_gamification_service
from app.models.user import User
from app.schemas.user import AvatarConfig, UserSettingsUpdate, UserSummary
from app.services.gamification_service import GamificationService

router = APIRouter(prefix="/api/me", tags=["user"])


@router.get("", response_model=UserSummary)
def get_me(
    user: User = Depends(get_current_learner),
    service: GamificationService = Depends(get_gamification_service),
) -> UserSummary:
    return service.get_summary(user)


@router.patch("/settings", response_model=UserSummary)
def update_settings(
    payload: UserSettingsUpdate,
    user: User = Depends(get_current_learner),
    service: GamificationService = Depends(get_gamification_service),
) -> UserSummary:
    return service.update_settings(user, payload)


@router.patch("/avatar", response_model=UserSummary)
def update_avatar(
    payload: AvatarConfig,
    user: User = Depends(get_current_learner),
    service: GamificationService = Depends(get_gamification_service),
) -> UserSummary:
    return service.update_avatar(user, payload)
