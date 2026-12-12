from fastapi import APIRouter, Depends, Query

from app.core.constants import LEADERBOARD_DEFAULT_LIMIT, LEADERBOARD_MAX_LIMIT, REFILL_GEM_COST
from app.core.dependencies import (
    get_current_learner,
    get_gamification_service,
    get_hearts_service,
    get_leaderboard_service,
)
from app.models.user import User
from app.schemas.gamification import (
    DevClockShiftRequest,
    HeartRefillRequest,
    HeartRefillResponse,
    LeaderboardResponse,
    ProfileResponse,
)
from app.schemas.user import UserSummary
from app.services.gamification_service import GamificationService
from app.services.hearts_service import HeartsService
from app.services.leaderboard_service import LeaderboardService

router = APIRouter(prefix="/api", tags=["gamification"])


@router.post("/hearts/refill", response_model=HeartRefillResponse)
def refill_hearts_route(
    payload: HeartRefillRequest,
    user: User = Depends(get_current_learner),
    hearts_service: HeartsService = Depends(get_hearts_service),
) -> HeartRefillResponse:
    if payload.method == "gems":
        next_heart_at = hearts_service.refill_with_gems(user, gem_cost=REFILL_GEM_COST)
    else:
        next_heart_at = hearts_service.restore_one_heart(user)

    return HeartRefillResponse(
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        gems=user.gems,
        next_heart_at=next_heart_at,
    )


@router.get("/leaderboard", response_model=LeaderboardResponse)
def get_leaderboard_route(
    limit: int = Query(default=LEADERBOARD_DEFAULT_LIMIT, ge=1, le=LEADERBOARD_MAX_LIMIT),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_learner),
    service: LeaderboardService = Depends(get_leaderboard_service),
) -> LeaderboardResponse:
    return service.get_leaderboard(user, limit=limit, offset=offset)


@router.get("/profile", response_model=ProfileResponse)
def get_profile_route(
    user: User = Depends(get_current_learner),
    service: GamificationService = Depends(get_gamification_service),
) -> ProfileResponse:
    return service.get_profile(user)


@router.post("/dev/clock", response_model=UserSummary)
def shift_dev_clock_route(
    payload: DevClockShiftRequest,
    user: User = Depends(get_current_learner),
    service: GamificationService = Depends(get_gamification_service),
) -> UserSummary:
    return service.shift_dev_clock(user, offset_days=payload.offset_days, reset=payload.reset)
