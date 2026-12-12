"""Checker strategy for two-column match-pairs exercises."""

from app.core.errors import ValidationDomainError
from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion, MatchPairsAnswerPayload
from app.services.exercise_checkers.base import ValidationResult


class MatchPairsChecker:
    def check(self, exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
        if not isinstance(payload, MatchPairsAnswerPayload):
            raise ValidationDomainError("Answer payload type must be 'match_pairs'.")

        left_opts = {opt.id: opt for opt in exercise.options if opt.side == "left"}
        right_opts = {opt.id: opt for opt in exercise.options if opt.side == "right"}

        if len(payload.pairs) != len(left_opts):
            return ValidationResult(False, "All pairs must be matched", "Complete all matching pairs")

        seen_left: set[int] = set()
        seen_right: set[int] = set()
        all_match = True

        for item in payload.pairs:
            if (
                item.left_id not in left_opts
                or item.right_id not in right_opts
                or item.left_id in seen_left
                or item.right_id in seen_right
            ):
                raise ValidationDomainError("Invalid pair IDs in match_pairs submission.")
            seen_left.add(item.left_id)
            seen_right.add(item.right_id)
            if left_opts[item.left_id].match_pair_key != right_opts[item.right_id].match_pair_key:
                all_match = False

        if all_match:
            return ValidationResult(True, "All pairs matched!", "Nicely done!")
        translations = {option.match_pair_key: option.text for option in right_opts.values()}
        solution = ", ".join(
            f"{option.text} → {translations[option.match_pair_key]}" for option in left_opts.values()
        )
        return ValidationResult(False, solution, "Check the matching pairs carefully")
