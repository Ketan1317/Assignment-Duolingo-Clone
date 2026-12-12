from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.constants import DAILY_GOAL_OPTIONS


class UserSummary(BaseModel):
    """Hydrated summary of the active learner for headers, path, and settings."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    display_name: str
    avatar_color: str
    total_xp: int
    weekly_xp: int
    daily_xp_goal: int
    daily_xp_earned: int
    daily_goal_met: bool
    daily_lessons_completed: int
    daily_best_accuracy: int
    current_streak: int
    longest_streak: int
    last_activity_date: date | None
    hearts: int
    max_hearts: int
    next_heart_at: datetime | None
    gems: int
    league_name: str
    timezone: str
    sound_enabled: bool


class UserSettingsUpdate(BaseModel):
    """Settings payload for daily goal, sound effects, and timezone."""

    daily_xp_goal: Literal[10, 20, 30, 50] | None = None
    sound_enabled: bool | None = None
    timezone: str | None = Field(default=None, min_length=1, max_length=64)

    @field_validator("daily_xp_goal")
    @classmethod
    def check_goal_option(cls, value: int | None) -> int | None:
        if value is not None and value not in DAILY_GOAL_OPTIONS:
            raise ValueError(f"Daily goal must be one of {DAILY_GOAL_OPTIONS}")
        return value
