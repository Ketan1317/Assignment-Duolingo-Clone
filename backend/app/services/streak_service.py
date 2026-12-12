"""Streak state transitions driven strictly by the injected Clock."""

from datetime import date

from app.models.user import User


def next_streak_state(
    current_streak: int,
    longest_streak: int,
    last_activity_date: date | None,
    today: date,
) -> tuple[int, int, date, bool]:
    """Pure streak transition logic: same day, consecutive day, or reset after gap."""
    if last_activity_date == today:
        return current_streak, longest_streak, today, False

    if last_activity_date is not None and (today - last_activity_date).days == 1:
        updated = current_streak + 1
        return updated, max(longest_streak, updated), today, True

    return 1, max(longest_streak, 1), today, True


class StreakService:
    """Applies streak advancement when a lesson completes."""

    def apply_completion(self, user: User, today: date) -> bool:
        new_current, new_longest, new_date, incremented = next_streak_state(
            current_streak=user.current_streak,
            longest_streak=user.longest_streak,
            last_activity_date=user.last_activity_date,
            today=today,
        )
        user.current_streak = new_current
        user.longest_streak = new_longest
        user.last_activity_date = new_date
        return incremented
