from typing import Any, Literal

from pydantic import BaseModel, Field


class ExerciseOptionOut(BaseModel):
    """Public option shape (never leaks is_correct)."""

    id: int
    order_index: int
    text: str
    side: Literal["left", "right"] | None = None
    icon_hint: str | None = None


class ExerciseOut(BaseModel):
    """Public exercise shape served to the lesson player."""

    id: int
    order_index: int
    exercise_type: Literal["multiple_choice", "word_bank", "match_pairs", "fill_in_blank", "type_answer"]
    prompt_instruction: str
    prompt_text: str
    prompt_audio_text: str | None = None
    hint_text: str | None = None
    options: list[ExerciseOptionOut]


class LessonStartResponse(BaseModel):
    session_id: str
    lesson_id: int
    lesson_title: str
    is_practice_mode: bool
    time_limit_seconds: int | None = None
    hearts: int
    max_hearts: int
    exercises: list[ExerciseOut]


class SessionResumeResponse(BaseModel):
    session_id: str
    lesson_id: int
    lesson_title: str
    status: Literal["in_progress", "completed", "failed", "abandoned"]
    is_practice_mode: bool
    hearts: int
    max_hearts: int
    completed_exercise_ids: list[int]
    correct_count: int
    incorrect_count: int
    exercises: list[ExerciseOut]


class AnswerRequest(BaseModel):
    exercise_id: int
    answer: dict[str, Any]
    idempotency_key: str = Field(..., min_length=4, max_length=64)


class AnswerResponse(BaseModel):
    is_correct: bool
    correct_display: str
    feedback_message: str
    hearts_remaining: int
    session_status: Literal["in_progress", "completed", "failed", "abandoned"]


class CompleteLessonResponse(BaseModel):
    session_id: str
    xp_earned: int
    perfect_bonus: int
    total_xp: int
    weekly_xp: int
    daily_xp_earned: int
    daily_xp_goal: int
    daily_goal_met: bool
    accuracy_percent: int
    streak_incremented: bool
    new_streak: int
    hearts_restored: int
    hearts: int
    unlocked_lesson_id: int | None
    newly_unlocked_achievements: list[str]
