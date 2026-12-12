"""Achievement evaluation strategy rules."""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class LearnerMetrics:
    unit_1_completed: int
    perfect_lessons: int
    total_xp: int
    longest_streak: int


class AchievementRule(Protocol):
    """Strategy interface computing metric progress toward an achievement badge."""

    def progress(self, metrics: LearnerMetrics) -> int: ...

    def is_earned(self, metrics: LearnerMetrics, target_value: int) -> bool: ...


class TotalXpRule:
    def progress(self, metrics: LearnerMetrics) -> int:
        return metrics.total_xp

    def is_earned(self, metrics: LearnerMetrics, target_value: int) -> bool:
        return metrics.total_xp >= target_value


class StreakRule:
    def progress(self, metrics: LearnerMetrics) -> int:
        return metrics.longest_streak

    def is_earned(self, metrics: LearnerMetrics, target_value: int) -> bool:
        return metrics.longest_streak >= target_value


class Unit1MasterRule:
    def progress(self, metrics: LearnerMetrics) -> int:
        return metrics.unit_1_completed

    def is_earned(self, metrics: LearnerMetrics, target_value: int) -> bool:
        return metrics.unit_1_completed >= target_value


class PerfectLessonRule:
    def progress(self, metrics: LearnerMetrics) -> int:
        return metrics.perfect_lessons

    def is_earned(self, metrics: LearnerMetrics, target_value: int) -> bool:
        return metrics.perfect_lessons >= target_value


ACHIEVEMENT_RULES: dict[str, AchievementRule] = {
    "xp_100": TotalXpRule(),
    "streak_7": StreakRule(),
    "unit_1_master": Unit1MasterRule(),
    "perfect_lesson": PerfectLessonRule(),
}

ACTIVE_ACHIEVEMENT_CODES = tuple(ACHIEVEMENT_RULES)
