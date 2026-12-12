"""Weekly league leaderboard ranking service."""

from datetime import timedelta

from app.core.clock import Clock
from app.core.constants import (
    LEADERBOARD_DEFAULT_LIMIT,
    LEADERBOARD_DEMOTION_BOTTOM_N,
    LEADERBOARD_DEMOTION_MIN_TOTAL,
    LEADERBOARD_MAX_LIMIT,
    LEADERBOARD_PROMOTION_TOP_N,
    LEADERBOARD_RESETS_IN_DAYS,
)
from app.models.user import User
from app.repositories.leaderboard_repo import LeaderboardRepository
from app.schemas.gamification import LeaderboardEntry, LeaderboardResponse


class LeaderboardService:
    """Computes bounded league rankings from rolling 7-day daily XP totals."""

    def __init__(self, leaderboard_repo: LeaderboardRepository, clock: Clock) -> None:
        self._repo = leaderboard_repo
        self._clock = clock

    def get_leaderboard(
        self,
        current_user: User,
        limit: int = LEADERBOARD_DEFAULT_LIMIT,
        offset: int = 0,
    ) -> LeaderboardResponse:
        bounded_limit = max(1, min(limit, LEADERBOARD_MAX_LIMIT))
        bounded_offset = max(0, offset)
        today = self._clock.today_for_tz(current_user.timezone)
        week_start = today - timedelta(days=6)

        rows, total = self._repo.list_league_rankings(
            league_name=current_user.league_name,
            week_start_date=week_start,
            limit=bounded_limit,
            offset=bounded_offset,
        )

        entries: list[LeaderboardEntry] = []
        for idx, (member, rolling_xp) in enumerate(rows, start=bounded_offset + 1):
            if idx <= LEADERBOARD_PROMOTION_TOP_N:
                zone = "promotion"
            elif total >= LEADERBOARD_DEMOTION_MIN_TOTAL and idx > total - LEADERBOARD_DEMOTION_BOTTOM_N:
                zone = "demotion"
            else:
                zone = "safe"

            entries.append(
                LeaderboardEntry(
                    rank=idx,
                    user_id=member.id,
                    username=member.username,
                    display_name=member.display_name,
                    avatar_color=member.avatar_color,
                    weekly_xp=rolling_xp,
                    current_streak=member.current_streak,
                    is_current_user=(member.id == current_user.id),
                    zone=zone,
                )
            )

        return LeaderboardResponse(
            league_name=current_user.league_name,
            resets_in_days=LEADERBOARD_RESETS_IN_DAYS,
            total_entries=total,
            limit=bounded_limit,
            offset=bounded_offset,
            entries=entries,
        )
