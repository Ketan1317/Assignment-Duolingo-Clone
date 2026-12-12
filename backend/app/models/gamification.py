from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class DailyActivity(Base):
    """Daily XP and lesson completion rollup per user calendar day."""

    __tablename__ = "daily_activity"
    __table_args__ = (
        UniqueConstraint("user_id", "activity_date", name="uq_user_daily_date"),
        Index("idx_daily_activity_date", "activity_date"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    activity_date: Mapped[date] = mapped_column(Date, nullable=False)
    xp_earned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    lessons_completed: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    best_accuracy: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    goal_met: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class SpeechDailyUsage(Base):
    """Global daily Deepgram request budget."""

    __tablename__ = "speech_daily_usage"
    __table_args__ = (CheckConstraint("request_count >= 0", name="ck_speech_daily_usage_count"),)

    usage_date: Mapped[date] = mapped_column(Date, primary_key=True)
    request_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class LearnerSpeechDailyUsage(Base):
    __tablename__ = "learner_speech_daily_usage"
    __table_args__ = (CheckConstraint("request_count >= 0", name="ck_learner_speech_count"),)

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    usage_date: Mapped[date] = mapped_column(Date, primary_key=True)
    request_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class XpTransaction(Base):
    """Immutable XP ledger preventing duplicate session XP awards."""

    __tablename__ = "xp_transactions"
    __table_args__ = (UniqueConstraint("session_id", "source", name="uq_xp_session_source"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    session_id: Mapped[str | None] = mapped_column(
        ForeignKey("lesson_sessions.id", ondelete="SET NULL"), nullable=True
    )
    amount: Mapped[int] = mapped_column(Integer, nullable=False)
    source: Mapped[str] = mapped_column(String(32), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.now())


class Achievement(Base):
    """Achievement badge definition."""

    __tablename__ = "achievements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(80), nullable=False)
    description: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(32), nullable=False)
    target_value: Mapped[int] = mapped_column(Integer, nullable=False)
    badge_color: Mapped[str] = mapped_column(String(16), nullable=False)


class UserAchievement(Base):
    """Tracks per-user progress and unlock timestamp for each achievement."""

    __tablename__ = "user_achievements"
    __table_args__ = (UniqueConstraint("user_id", "achievement_id", name="uq_user_achievement"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    achievement_id: Mapped[int] = mapped_column(
        ForeignKey("achievements.id", ondelete="CASCADE"), nullable=False
    )
    progress_value: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    unlocked_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class SystemClockState(Base):
    """Single-row simulated day offset persisted in SQLite for stateless dev clock testing."""

    __tablename__ = "system_clock_state"
    __table_args__ = (CheckConstraint("id = 1", name="ck_single_clock_row"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    offset_days: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
