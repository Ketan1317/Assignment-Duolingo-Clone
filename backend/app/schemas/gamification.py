from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.user import AvatarConfig, UserSummary


class HeartRefillRequest(BaseModel):
    method: Literal["gems", "practice"]


class HeartRefillResponse(BaseModel):
    hearts: int
    max_hearts: int
    gems: int
    next_heart_at: datetime | None


LeaderboardZone = Literal["promotion", "safe", "demotion"]


class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    username: str
    display_name: str
    avatar_color: str
    avatar_config: AvatarConfig | None = None
    weekly_xp: int
    current_streak: int
    is_current_user: bool
    zone: LeaderboardZone


class LeaderboardResponse(BaseModel):
    league_name: str
    resets_in_days: int
    total_entries: int
    current_user_rank: int | None = None
    limit: int
    offset: int
    entries: list[LeaderboardEntry]


class DailyHistoryPoint(BaseModel):
    activity_date: date
    xp_earned: int
    lessons_completed: int
    goal_met: bool


class AchievementItem(BaseModel):
    code: str
    title: str
    description: str
    category: str
    target_value: int
    progress_value: int
    badge_color: str
    unlocked: bool
    unlocked_at: datetime | None


class ProfileResponse(BaseModel):
    user: UserSummary
    joined_on: date
    lessons_completed: int
    total_lessons: int
    weekly_history: list[DailyHistoryPoint]
    achievements: list[AchievementItem]


class DevClockShiftRequest(BaseModel):
    offset_days: int = Field(default=1, ge=-30, le=30)
    reset: bool = False
