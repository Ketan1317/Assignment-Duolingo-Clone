"""Strategy protocol and result DTO for exercise answer checkers."""

from dataclasses import dataclass
from typing import Protocol

from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion


@dataclass(frozen=True)
class ValidationResult:
    is_correct: bool
    correct_display: str
    feedback_message: str


class ExerciseChecker(Protocol):
    """Strategy interface implemented once per exercise type."""

    def check(self, exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
        """Validate learner submission against server-stored answer rules."""
        ...
