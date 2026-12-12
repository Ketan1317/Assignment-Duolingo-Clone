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
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class User(Base):
    """Learner account (default learner + seeded leaderboard cohort)."""

    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("total_xp >= 0", name="ck_user_total_xp"),
        CheckConstraint("weekly_xp >= 0", name="ck_user_weekly_xp"),
        CheckConstraint("daily_xp_goal IN (10, 20, 30, 50)", name="ck_user_daily_goal"),
        CheckConstraint("current_streak >= 0", name="ck_user_current_streak"),
        CheckConstraint("longest_streak >= 0", name="ck_user_longest_streak"),
        CheckConstraint("hearts >= 0 AND hearts <= 5", name="ck_user_hearts"),
        CheckConstraint("gems >= 0", name="ck_user_gems"),
        Index("idx_users_weekly_xp", "weekly_xp"),
        Index(
            "uq_users_single_default",
            "is_default_learner",
            unique=True,
            sqlite_where=text("is_default_learner = 1"),
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    display_name: Mapped[str] = mapped_column(String(100), nullable=False)
    avatar_color: Mapped[str] = mapped_column(String(16), nullable=False, default="#1CB0F6")
    avatar_config_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_default_learner: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    active_course_id: Mapped[int | None] = mapped_column(ForeignKey("courses.id"), nullable=True)

    total_xp: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    weekly_xp: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    daily_xp_goal: Mapped[int] = mapped_column(Integer, nullable=False, default=50)
    current_streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    longest_streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    last_activity_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    hearts: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    max_hearts: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    last_heart_lost_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    gems: Mapped[int] = mapped_column(Integer, nullable=False, default=250)
    league_name: Mapped[str] = mapped_column(String(32), nullable=False, default="Silver League")
    league_week: Mapped[date | None] = mapped_column(Date, nullable=True)
    timezone: Mapped[str] = mapped_column(String(64), nullable=False, default="UTC")
    sound_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    animations_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    motivational_messages_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    listening_exercises_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.now())

    lesson_progress: Mapped[list["UserLessonProgress"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )


class UserLessonProgress(Base):
    """Authoritative per-user progression state for each lesson node."""

    __tablename__ = "user_lesson_progress"
    __table_args__ = (
        UniqueConstraint("user_id", "lesson_id", name="uq_user_lesson"),
        CheckConstraint("status IN ('locked','available','completed')", name="ck_ulp_status"),
        Index("idx_ulp_user_status", "user_id", "status"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    lesson_id: Mapped[int] = mapped_column(ForeignKey("lessons.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="locked")
    attempts_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    best_accuracy: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    crown_level: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    user: Mapped["User"] = relationship(back_populates="lesson_progress")
