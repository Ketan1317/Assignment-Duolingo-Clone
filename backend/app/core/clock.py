"""Injectable Clock abstraction for deterministic time and date calculations."""

from datetime import UTC, date, datetime, timedelta, tzinfo
from typing import Protocol
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


def utc_to_local_date(now_utc: datetime, tz_name: str) -> date:
    """Convert a naive UTC datetime into a learner's calendar date."""
    aware_utc = now_utc.replace(tzinfo=UTC)
    tz: tzinfo
    try:
        tz = ZoneInfo(tz_name or "UTC")
    except ZoneInfoNotFoundError:
        tz = UTC
    return aware_utc.astimezone(tz).date()


def league_week_start(today: date) -> date:
    """Return the Sunday that starts the leaderboard week."""
    return today - timedelta(days=(today.weekday() + 1) % 7)


class Clock(Protocol):
    """Abstract time source so streak and heart regeneration never call datetime.now() directly."""

    def now_utc(self) -> datetime:
        """Return current naive UTC datetime."""
        ...

    def today_for_tz(self, tz_name: str) -> date:
        """Return current calendar date in the given IANA timezone."""
        ...


class SystemClock:
    """Production wall-clock time source."""

    def now_utc(self) -> datetime:
        return datetime.now(UTC).replace(tzinfo=None)

    def today_for_tz(self, tz_name: str) -> date:
        return utc_to_local_date(self.now_utc(), tz_name)


class OffsetClock:
    """Deterministic offset clock for dev time-travel and automated tests."""

    def __init__(self, delta: timedelta = timedelta(), base_utc: datetime | None = None) -> None:
        self._delta = delta
        self._base_utc = base_utc

    def now_utc(self) -> datetime:
        base = self._base_utc if self._base_utc is not None else datetime.now(UTC).replace(tzinfo=None)
        return base + self._delta

    def today_for_tz(self, tz_name: str) -> date:
        return utc_to_local_date(self.now_utc(), tz_name)
