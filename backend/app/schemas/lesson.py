from typing import Annotated, Literal

from pydantic import BaseModel, Field, PositiveInt, TypeAdapter

AcceptedTexts = Annotated[list[str], Field(min_length=1)]
AcceptedTokens = Annotated[list[AcceptedTexts], Field(min_length=1)]
text_answers = TypeAdapter(AcceptedTexts)
token_answers = TypeAdapter(AcceptedTokens)
attempt_exercises: TypeAdapter[list[int]] = TypeAdapter(Annotated[list[PositiveInt], Field(min_length=1)])


class MultipleChoiceAnswerPayload(BaseModel):
    type: Literal["multiple_choice"]
    option_id: int = Field(..., ge=1)


class FillInBlankAnswerPayload(BaseModel):
    type: Literal["fill_in_blank"]
    option_id: int = Field(..., ge=1)


class WordBankAnswerPayload(BaseModel):
    type: Literal["word_bank"]
    option_ids: list[Annotated[int, Field(ge=1)]] = Field(..., min_length=1, max_length=64)


class MatchPairItem(BaseModel):
    left_id: int = Field(..., ge=1)
    right_id: int = Field(..., ge=1)


class MatchPairsAnswerPayload(BaseModel):
    type: Literal["match_pairs"]
    pairs: list[MatchPairItem] = Field(..., min_length=1, max_length=64)


class TypeAnswerPayload(BaseModel):
    type: Literal["type_answer"]
    text: str = Field(..., min_length=1, max_length=255)


class SpeakingAnswerPayload(BaseModel):
    type: Literal["speaking"]
    transcript: str = Field(..., min_length=1, max_length=300)


AnswerPayloadUnion = Annotated[
    MultipleChoiceAnswerPayload
    | FillInBlankAnswerPayload
    | WordBankAnswerPayload
    | MatchPairsAnswerPayload
    | TypeAnswerPayload
    | SpeakingAnswerPayload,
    Field(discriminator="type"),
]


class SeedMultipleChoiceOption(BaseModel):
    text: str
    is_correct: bool = False
    icon_hint: str | None = None


class SeedMultipleChoiceExercise(BaseModel):
    schema_version: Literal[1] = 1
    type: Literal["multiple_choice", "fill_in_blank"]
    instruction: str
    prompt: str
    audio: str | None = None
    hint: str | None = None
    options: list[SeedMultipleChoiceOption] = Field(..., min_length=2)


class SeedWordBankExercise(BaseModel):
    schema_version: Literal[1] = 1
    type: Literal["word_bank"]
    instruction: str
    prompt: str
    audio: str | None = None
    hint: str | None = None
    tokens: list[str] = Field(..., min_length=2)
    accepted: AcceptedTokens


class SeedMatchPairsExercise(BaseModel):
    schema_version: Literal[1] = 1
    type: Literal["match_pairs"]
    instruction: str
    prompt: str
    hint: str | None = None
    pairs: list[tuple[str, str]] = Field(..., min_length=2)


class SeedTypeAnswerExercise(BaseModel):
    schema_version: Literal[1] = 1
    type: Literal["type_answer", "speaking"]
    instruction: str
    prompt: str
    audio: str | None = None
    hint: str | None = None
    accepted: AcceptedTexts


SeedSpeakingExercise = SeedTypeAnswerExercise


SeedExercisePayload = Annotated[
    SeedMultipleChoiceExercise | SeedWordBankExercise | SeedMatchPairsExercise | SeedTypeAnswerExercise,
    Field(discriminator="type"),
]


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
    schema_version: Literal[1] = 1
    exercise_type: Literal[
        "multiple_choice",
        "word_bank",
        "match_pairs",
        "fill_in_blank",
        "type_answer",
        "speaking",
    ]
    prompt_instruction: str
    prompt_text: str
    prompt_audio_text: str | None = None
    hint_text: str | None = None
    options: list[ExerciseOptionOut]


class LessonStartResponse(BaseModel):
    session_id: str
    lesson_id: int
    lesson_title: str
    lesson_type: Literal["standard", "chest", "legendary"] = "standard"
    is_practice_mode: bool
    time_limit_seconds: int | None = None
    hearts: int
    max_hearts: int
    exercises: list[ExerciseOut]


class SessionResumeResponse(BaseModel):
    time_limit_seconds: int | None = None
    session_id: str
    lesson_id: int
    lesson_title: str
    lesson_type: Literal["standard", "chest", "legendary"] = "standard"
    status: Literal["in_progress", "completed", "failed", "abandoned"]
    is_practice_mode: bool
    hearts: int
    max_hearts: int
    completed_exercise_ids: list[int]
    correct_count: int
    incorrect_count: int
    exercises: list[ExerciseOut]


class AnswerRequest(BaseModel):
    exercise_id: int = Field(..., ge=1)
    answer: AnswerPayloadUnion
    idempotency_key: str = Field(..., min_length=4, max_length=64)


class AnswerResponse(BaseModel):
    is_correct: bool
    correct_display: str
    feedback_message: str
    hearts_remaining: int
    session_status: Literal["in_progress", "completed", "failed", "abandoned"]


class SpeechTranscribeResponse(BaseModel):
    transcript: str
    confidence: float
    language: str
    model: str
    remaining_attempts: int


class SkipSpeakingResponse(BaseModel):
    skipped: bool
    exercise_id: int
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
