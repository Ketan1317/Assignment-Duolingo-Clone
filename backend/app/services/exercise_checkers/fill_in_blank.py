"""Checker strategy for fill-in-the-blank exercises."""

from app.core.errors import ValidationDomainError
from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion, FillInBlankAnswerPayload
from app.services.exercise_checkers.base import ValidationResult
from app.services.exercise_checkers.multiple_choice import check_option_selection


class FillInBlankChecker:
    def check(self, exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
        if not isinstance(payload, FillInBlankAnswerPayload):
            raise ValidationDomainError("Answer payload type must be 'fill_in_blank'.")
        return check_option_selection(exercise, payload)
