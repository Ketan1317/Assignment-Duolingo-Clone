"""Checker strategy for spoken pronunciation exercises transcribed via Deepgram."""

from app.core.errors import ValidationDomainError
from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion, SpeakingAnswerPayload, text_answers
from app.services.exercise_checkers.base import ValidationResult
from app.services.exercise_checkers.normalize import (
    levenshtein_distance,
    normalize_text,
    strip_accents,
)


def _token_overlap_ratio(spoken: str, target: str) -> float:
    spoken_words = spoken.split()
    target_words = target.split()
    if not spoken_words or not target_words:
        return 0.0
    matched = sum(1 for word in target_words if word in spoken_words)
    return matched / max(len(target_words), len(spoken_words))


class SpeakingChecker:
    """Validates speech transcripts flexibly while preserving target phrase accuracy."""

    def check(self, exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
        if not isinstance(payload, SpeakingAnswerPayload):
            raise ValidationDomainError("Answer payload type must be 'speaking'.")

        raw_transcript = payload.transcript.strip()
        if not raw_transcript:
            raise ValidationDomainError("Speech transcript cannot be empty.")

        accepted = text_answers.validate_json(exercise.accepted_answers_json, strict=True)
        submitted_norm = normalize_text(raw_transcript)
        submitted_ascii = strip_accents(submitted_norm)
        canonical_display = str(accepted[0])

        for variant in accepted:
            target_norm = normalize_text(str(variant))
            if submitted_norm == target_norm or submitted_ascii == strip_accents(target_norm):
                return ValidationResult(True, canonical_display, f'Heard: "{raw_transcript}"')

        for variant in accepted:
            target_ascii = strip_accents(normalize_text(str(variant)))
            max_distance = 1 if len(target_ascii) <= 8 else max(2, len(target_ascii) // 7)
            if (
                levenshtein_distance(submitted_ascii, target_ascii) <= max_distance
                or _token_overlap_ratio(submitted_ascii, target_ascii) >= 0.8
            ):
                return ValidationResult(True, canonical_display, f'Close enough! Heard: "{raw_transcript}"')

        return ValidationResult(
            False,
            canonical_display,
            f'Heard "{raw_transcript}". Try saying: {canonical_display}',
        )
