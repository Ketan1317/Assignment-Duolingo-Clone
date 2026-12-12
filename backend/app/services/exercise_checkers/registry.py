"""Strategy registry mapping each exercise type to its answer checker."""

from app.core.errors import ValidationDomainError
from app.models.course import Exercise
from app.schemas.lesson import AnswerPayloadUnion
from app.services.exercise_checkers.base import ExerciseChecker, ValidationResult
from app.services.exercise_checkers.fill_in_blank import FillInBlankChecker
from app.services.exercise_checkers.match_pairs import MatchPairsChecker
from app.services.exercise_checkers.multiple_choice import MultipleChoiceChecker
from app.services.exercise_checkers.speaking import SpeakingChecker
from app.services.exercise_checkers.type_answer import TypeAnswerChecker
from app.services.exercise_checkers.word_bank import WordBankChecker

CHECKER_REGISTRY: dict[str, ExerciseChecker] = {
    "multiple_choice": MultipleChoiceChecker(),
    "word_bank": WordBankChecker(),
    "match_pairs": MatchPairsChecker(),
    "fill_in_blank": FillInBlankChecker(),
    "type_answer": TypeAnswerChecker(),
    "speaking": SpeakingChecker(),
}


def evaluate_answer(exercise: Exercise, payload: AnswerPayloadUnion) -> ValidationResult:
    """Validate learner submission through the registered strategy checker."""
    checker = CHECKER_REGISTRY.get(exercise.exercise_type)
    if checker is None:
        raise ValidationDomainError(f"Unsupported exercise type: {exercise.exercise_type}")
    return checker.check(exercise, payload)
