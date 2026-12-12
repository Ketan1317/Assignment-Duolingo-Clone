import logging
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator

from app.core.constants import DAILY_GOAL_OPTIONS

logger = logging.getLogger("duolingo.user")

HEX_COLOR_PATTERN = r"^#[0-9A-Fa-f]{6}$"


class AvatarConfig(BaseModel):
    """Customizable character avatar configuration persisted per learner."""

    skin_tone: str = Field(default="#6D3B32", pattern=HEX_COLOR_PATTERN)
    body: Literal["slim", "standard", "broad", "tapered", "relaxed", "round"] = "standard"
    eye_color: str = Field(default="#4B4B4B", pattern=HEX_COLOR_PATTERN)
    expression: Literal["smile", "grin", "happy", "smirk", "surprised", "calm"] = "smile"
    hair_color: str = Field(default="#4B4B4B", pattern=HEX_COLOR_PATTERN)
    hairstyle: Literal["none", "buzz", "curl", "tuft", "fade", "bob", "afro", "parted"] = "none"
    glasses_color: str = Field(default="#1859B8", pattern=HEX_COLOR_PATTERN)
    glasses: Literal["none", "thick_square", "round_retro", "half_rim", "sunglasses", "rectangular"] = "none"
    facial_hair_color: str = Field(default="#4B4B4B", pattern=HEX_COLOR_PATTERN)
    facial_hair: Literal["none", "mustache", "full_beard", "goatee", "stubble", "short_beard"] = "none"
    headwear_color: str = Field(default="#9069CD", pattern=HEX_COLOR_PATTERN)
    headwear: Literal["none", "cap", "duo_cap", "bandana", "headband", "beanie", "turban"] = "none"
    clothing_color: str = Field(default="#C78CE8", pattern=HEX_COLOR_PATTERN)
    background_color: str = Field(default="#E5E5E5", pattern=HEX_COLOR_PATTERN)


def parse_avatar_config(raw: str | None) -> AvatarConfig | None:
    """Validate serialized avatar JSON safely; ignore corrupt payloads with a warning."""
    if not raw:
        return None
    try:
        return AvatarConfig.model_validate_json(raw)
    except ValidationError:
        logger.warning("Ignoring invalid stored avatar_config_json payload.")
        return None


class UserSummary(BaseModel):
    """Hydrated summary of the active learner for headers, path, and settings."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    display_name: str
    avatar_color: str
    avatar_config: AvatarConfig | None = None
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
    animations_enabled: bool
    motivational_messages_enabled: bool
    listening_exercises_enabled: bool


class UserSettingsUpdate(BaseModel):
    """Settings payload for daily goal, sound effects, and timezone."""

    daily_xp_goal: Literal[10, 20, 30, 50] | None = None
    sound_enabled: bool | None = None
    animations_enabled: bool | None = None
    motivational_messages_enabled: bool | None = None
    listening_exercises_enabled: bool | None = None
    timezone: str | None = Field(default=None, min_length=1, max_length=64)

    @field_validator("daily_xp_goal")
    @classmethod
    def check_goal_option(cls, value: int | None) -> int | None:
        if value is not None and value not in DAILY_GOAL_OPTIONS:
            raise ValueError(f"Daily goal must be one of {DAILY_GOAL_OPTIONS}")
        return value
