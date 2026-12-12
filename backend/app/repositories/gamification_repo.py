"""Daily activity, XP ledger, achievements, and simulated clock persistence."""

from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.gamification import (
    Achievement,
    DailyActivity,
    SystemClockState,
    UserAchievement,
    XpTransaction,
)


class GamificationRepository:
    """Persistence for daily XP rollups, XP ledger, badges, and simulated clock state."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def sum_weekly_xp(self, user_id: int, start: date) -> int:
        total = self._db.scalar(
            select(func.sum(DailyActivity.xp_earned)).where(
                DailyActivity.user_id == user_id,
                DailyActivity.activity_date >= start,
                DailyActivity.activity_date < start + timedelta(days=7),
            )
        )
        return int(total or 0)

    def get_daily_activity(self, user_id: int, activity_date: date) -> DailyActivity | None:
        return self._db.scalar(
            select(DailyActivity).where(
                DailyActivity.user_id == user_id,
                DailyActivity.activity_date == activity_date,
            )
        )

    def get_or_create_daily_activity(self, user_id: int, activity_date: date) -> DailyActivity:
        daily = self.get_daily_activity(user_id, activity_date)
        if not daily:
            daily = DailyActivity(
                user_id=user_id,
                activity_date=activity_date,
                xp_earned=0,
                lessons_completed=0,
                best_accuracy=0,
                goal_met=False,
            )
            self._db.add(daily)
            self._db.flush()
        return daily

    def list_daily_history(self, user_id: int, start_date: date) -> list[DailyActivity]:
        return list(
            self._db.scalars(
                select(DailyActivity)
                .where(
                    DailyActivity.user_id == user_id,
                    DailyActivity.activity_date >= start_date,
                )
                .order_by(DailyActivity.activity_date)
            ).all()
        )

    def get_xp_transaction(self, session_id: str, source: str) -> XpTransaction | None:
        return self._db.scalar(
            select(XpTransaction).where(
                XpTransaction.session_id == session_id,
                XpTransaction.source == source,
            )
        )

    def add_xp_transaction(self, tx: XpTransaction) -> None:
        self._db.add(tx)
        self._db.flush()

    def list_achievements(self, codes: tuple[str, ...]) -> list[Achievement]:
        return list(
            self._db.scalars(select(Achievement).where(Achievement.code.in_(codes)).order_by(Achievement.id))
        )

    def get_user_achievements_map(self, user_id: int) -> dict[int, UserAchievement]:
        rows = self._db.scalars(select(UserAchievement).where(UserAchievement.user_id == user_id)).all()
        return {ua.achievement_id: ua for ua in rows}

    def add_user_achievement(self, ua: UserAchievement) -> None:
        self._db.add(ua)
        self._db.flush()

    def list_achievements_with_progress(
        self, user_id: int, codes: tuple[str, ...]
    ) -> list[tuple[Achievement, UserAchievement | None]]:
        rows = self._db.execute(
            select(Achievement, UserAchievement)
            .outerjoin(
                UserAchievement,
                (UserAchievement.achievement_id == Achievement.id) & (UserAchievement.user_id == user_id),
            )
            .where(Achievement.code.in_(codes))
            .order_by(Achievement.id)
        ).all()
        return [(ach, ua) for ach, ua in rows]

    def get_clock_offset_days(self) -> int:
        row = self._db.scalar(select(SystemClockState).where(SystemClockState.id == 1))
        return row.offset_days if row else 0

    def shift_clock_offset(self, offset_days: int, reset: bool = False) -> int:
        row = self._db.scalar(select(SystemClockState).where(SystemClockState.id == 1))
        if not row:
            row = SystemClockState(id=1, offset_days=0 if reset else offset_days)
            self._db.add(row)
        elif reset:
            row.offset_days = 0
        else:
            row.offset_days += offset_days
        self._db.flush()
        return row.offset_days
