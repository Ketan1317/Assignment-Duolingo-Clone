"""Checker strategy for single-selection option exercises."""

import json

from app.core.errors import ValidationDomainError
from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion, FillInBlankAnswerPayload, MultipleChoiceAnswerPayload
from app.services.exercise_checkers.base import ValidationResult


def check_option_selection(
    exercise: Exercise,
    payload: MultipleChoiceAnswerPayload | FillInBlankAnswerPayload,
) -> ValidationResult:
    options_by_id = {opt.id: opt for opt in exercise.options}
    if payload.option_id not in options_by_id:
        raise ValidationDomainError("Invalid option_id for exercise.")

    accepted: list[str] = json.loads(exercise.accepted_answers_json)
    chosen = options_by_id[payload.option_id]
    correct_opts = [opt.text for opt in exercise.options if opt.is_correct]
    correct_display = correct_opts[0] if correct_opts else (str(accepted[0]) if accepted else "")

    if chosen.is_correct:
        return ValidationResult(True, correct_display, "Awesome!")
    return ValidationResult(False, correct_display, f"Correct solution: {correct_display}")


class MultipleChoiceChecker:
    def check(self, exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
        if not isinstance(payload, MultipleChoiceAnswerPayload):
            raise ValidationDomainError("Answer payload type must be 'multiple_choice'.")
        return check_option_selection(exercise, payload)
