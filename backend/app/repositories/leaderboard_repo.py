"""Weekly league leaderboard persistence and aggregation."""

from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.gamification import DailyActivity
from app.models.user import User


class LeaderboardRepository:
    """Aggregates rolling weekly XP from daily_activity behind a replaceable seam."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def list_league_members(self, league_name: str) -> list[User]:
        return list(self._db.scalars(select(User).where(User.league_name == league_name)))

    def get_rank(self, learner: User, week_start_date: date) -> int | None:
        weekly_sum = func.coalesce(func.sum(DailyActivity.xp_earned), 0)
        ranks = (
            select(
                User.id.label("user_id"),
                func.row_number()
                .over(order_by=(weekly_sum.desc(), User.total_xp.desc(), User.id.asc()))
                .label("rank"),
            )
            .outerjoin(
                DailyActivity,
                (DailyActivity.user_id == User.id)
                & (DailyActivity.activity_date >= week_start_date)
                & (DailyActivity.activity_date < week_start_date + timedelta(days=7)),
            )
            .where(User.league_name == learner.league_name)
            .group_by(User.id)
            .subquery()
        )
        rank = self._db.scalar(select(ranks.c.rank).where(ranks.c.user_id == learner.id))
        return int(rank) if rank is not None else None

    def list_league_rankings(
        self,
        league_name: str,
        week_start_date: date,
        limit: int,
        offset: int,
    ) -> tuple[list[tuple[User, int]], int]:
        weekly_sum = func.coalesce(func.sum(DailyActivity.xp_earned), 0)
        total_members = int(
            self._db.scalar(select(func.count(User.id)).where(User.league_name == league_name)) or 0
        )

        stmt = (
            select(User, weekly_sum.label("rolling_weekly_xp"))
            .outerjoin(
                DailyActivity,
                (DailyActivity.user_id == User.id)
                & (DailyActivity.activity_date >= week_start_date)
                & (DailyActivity.activity_date < week_start_date + timedelta(days=7)),
            )
            .where(User.league_name == league_name)
            .group_by(User.id)
            .order_by(weekly_sum.desc(), User.total_xp.desc(), User.id.asc())
            .limit(limit)
            .offset(offset)
        )
        rows = self._db.execute(stmt).all()
        return [(user, int(wxp or 0)) for user, wxp in rows], total_members
