"""Exercise answer checker strategies."""

from app.services.exercise_checkers.base import ExerciseChecker, ValidationResult
from app.services.exercise_checkers.normalize import (
    levenshtein_distance,
    normalize_text,
    strip_accents,
)
from app.services.exercise_checkers.registry import CHECKER_REGISTRY, evaluate_answer

__all__ = [
    "CHECKER_REGISTRY",
    "ExerciseChecker",
    "ValidationResult",
    "evaluate_answer",
    "levenshtein_distance",
    "normalize_text",
    "strip_accents",
]
