"""Weekly league leaderboard persistence and aggregation."""

from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.gamification import DailyActivity
from app.models.user import User


class LeaderboardRepository:
    """Aggregates rolling weekly XP from daily_activity behind a replaceable seam."""

    def __init__(self, db: Session) -> None:
        self._db = db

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
                (DailyActivity.user_id == User.id) & (DailyActivity.activity_date >= week_start_date),
            )
            .where(User.league_name == league_name)
            .group_by(User.id)
            .order_by(weekly_sum.desc(), User.total_xp.desc(), User.id.asc())
            .limit(limit)
            .offset(offset)
        )
        rows = self._db.execute(stmt).all()
        return [(user, int(wxp or 0)) for user, wxp in rows], total_members
