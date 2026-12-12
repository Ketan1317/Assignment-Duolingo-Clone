"""Checker strategy for free-form typed answer translation."""

from app.core.constants import TYPO_MAX_LEVENSHTEIN, TYPO_MIN_LENGTH
from app.core.errors import ValidationDomainError
from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion, TypeAnswerPayload, text_answers
from app.services.exercise_checkers.base import ValidationResult
from app.services.exercise_checkers.normalize import (
    levenshtein_distance,
    normalize_text,
    strip_accents,
)


class TypeAnswerChecker:
    def check(self, exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
        if not isinstance(payload, TypeAnswerPayload):
            raise ValidationDomainError("Answer payload type must be 'type_answer'.")

        raw_text = payload.text.strip()
        if not raw_text:
            raise ValidationDomainError("Text answer cannot be empty.")

        accepted = text_answers.validate_json(exercise.accepted_answers_json, strict=True)
        submitted_norm = normalize_text(raw_text)
        submitted_ascii = strip_accents(submitted_norm)
        canonical_display = str(accepted[0])

        for variant in accepted:
            if submitted_norm == normalize_text(str(variant)):
                return ValidationResult(True, canonical_display, "Excellent!")

        for variant in accepted:
            target_norm = normalize_text(str(variant))
            if submitted_ascii == strip_accents(target_norm):
                return ValidationResult(
                    True,
                    canonical_display,
                    f"Pay attention to the accents: {canonical_display}",
                )

        for variant in accepted:
            target_ascii = strip_accents(normalize_text(str(variant)))
            if (
                len(target_ascii) >= TYPO_MIN_LENGTH
                and levenshtein_distance(submitted_ascii, target_ascii) <= TYPO_MAX_LEVENSHTEIN
            ):
                return ValidationResult(
                    True,
                    canonical_display,
                    f"You have a small typo: {canonical_display}",
                )

        return ValidationResult(False, canonical_display, f"Correct solution: {canonical_display}")
