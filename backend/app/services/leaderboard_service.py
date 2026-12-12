"""Weekly league leaderboard ranking service."""

from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.core.clock import Clock, league_week_start
from app.core.constants import (
    LEADERBOARD_DEFAULT_LIMIT,
    LEADERBOARD_DEMOTION_BOTTOM_N,
    LEADERBOARD_DEMOTION_MIN_TOTAL,
    LEADERBOARD_MAX_LIMIT,
    LEADERBOARD_PROMOTION_TOP_N,
    LEAGUES,
)
from app.models.user import User
from app.repositories.leaderboard_repo import LeaderboardRepository
from app.schemas.gamification import LeaderboardEntry, LeaderboardResponse, LeaderboardZone
from app.schemas.user import parse_avatar_config


class LeaderboardService:
    """Computes bounded league rankings from calendar-week daily XP totals."""

    def __init__(self, leaderboard_repo: LeaderboardRepository, clock: Clock, db: Session) -> None:
        self._repo = leaderboard_repo
        self._clock = clock
        self._db = db

    def _roll_over(self, week_start: date) -> None:
        changes: list[tuple[User, str]] = []
        previous_week = week_start - timedelta(days=7)
        for index, league in enumerate(LEAGUES):
            members = self._repo.list_league_members(league)
            if not any(member.league_week is None or member.league_week < week_start for member in members):
                continue
            standings, total = self._repo.list_league_rankings(league, previous_week, len(members), 0)
            for rank, (member, xp) in enumerate(standings, 1):
                if member.league_week is not None and member.league_week >= week_start:
                    continue
                destination = league
                if member.league_week == previous_week and xp > 0 and rank <= LEADERBOARD_PROMOTION_TOP_N:
                    destination = LEAGUES[min(index + 1, len(LEAGUES) - 1)]
                elif (
                    member.league_week == previous_week
                    and total >= LEADERBOARD_DEMOTION_MIN_TOTAL
                    and rank > total - LEADERBOARD_DEMOTION_BOTTOM_N
                ):
                    destination = LEAGUES[max(index - 1, 0)]
                changes.append((member, destination))

        for member, destination in changes:
            member.league_name = destination
            member.league_week = week_start
        if changes:
            self._db.commit()

    def get_leaderboard(
        self,
        current_user: User,
        limit: int = LEADERBOARD_DEFAULT_LIMIT,
        offset: int = 0,
    ) -> LeaderboardResponse:
        bounded_limit = max(1, min(limit, LEADERBOARD_MAX_LIMIT))
        bounded_offset = max(0, offset)
        today = self._clock.today_for_tz("UTC")
        week_start = league_week_start(today)
        self._roll_over(week_start)

        rows, total = self._repo.list_league_rankings(
            league_name=current_user.league_name,
            week_start_date=week_start,
            limit=bounded_limit,
            offset=bounded_offset,
        )

        entries: list[LeaderboardEntry] = []
        for idx, (member, rolling_xp) in enumerate(rows, start=bounded_offset + 1):
            if idx <= LEADERBOARD_PROMOTION_TOP_N:
                zone: LeaderboardZone = "promotion"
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
                    avatar_config=parse_avatar_config(member.avatar_config_json),
                    weekly_xp=rolling_xp,
                    current_streak=member.current_streak,
                    is_current_user=(member.id == current_user.id),
                    zone=zone,
                )
            )

        return LeaderboardResponse(
            league_name=current_user.league_name,
            resets_in_days=(week_start + timedelta(days=7) - today).days,
            total_entries=total,
            current_user_rank=self._repo.get_rank(current_user, week_start),
            limit=bounded_limit,
            offset=bounded_offset,
            entries=entries,
        )
