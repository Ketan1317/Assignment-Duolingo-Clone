"""Checker strategy for word bank token construction."""

import json

from app.core.errors import ValidationDomainError
from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion, WordBankAnswerPayload
from app.services.exercise_checkers.base import ValidationResult
from app.services.exercise_checkers.normalize import normalize_text


class WordBankChecker:
    def check(self, exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
        if not isinstance(payload, WordBankAnswerPayload):
            raise ValidationDomainError("Answer payload type must be 'word_bank'.")

        if len(set(payload.option_ids)) != len(payload.option_ids):
            raise ValidationDomainError("Duplicate tile IDs in submission.")

        options_by_id = {opt.id: opt for opt in exercise.options}
        chosen_tokens: list[str] = []
        for oid in payload.option_ids:
            if oid not in options_by_id:
                raise ValidationDomainError("Invalid word bank option_id.")
            chosen_tokens.append(options_by_id[oid].text)

        accepted: list[list[str] | str] = json.loads(exercise.accepted_answers_json)
        submitted_sentence = normalize_text(" ".join(chosen_tokens))
        canonical_display = (
            " ".join(accepted[0]) if accepted and isinstance(accepted[0], list) else str(accepted[0])
        )

        for variant in accepted:
            variant_str = " ".join(variant) if isinstance(variant, list) else str(variant)
            if submitted_sentence == normalize_text(variant_str):
                return ValidationResult(True, canonical_display, "Great job!")

        return ValidationResult(False, canonical_display, f"Correct solution: {canonical_display}")
