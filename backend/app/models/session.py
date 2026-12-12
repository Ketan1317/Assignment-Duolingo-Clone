from datetime import datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class LessonSession(Base):
    """Tracks an active or completed lesson run for refresh recovery and idempotency."""

    __tablename__ = "lesson_sessions"
    __table_args__ = (
        CheckConstraint(
            "status IN ('in_progress','completed','failed','abandoned')", name="ck_session_status"
        ),
        Index("idx_sessions_user_status", "user_id", "status"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    lesson_id: Mapped[int] = mapped_column(ForeignKey("lessons.id", ondelete="CASCADE"), nullable=False)
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="in_progress")
    is_practice_mode: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_listening_practice: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_legendary: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deadline_at: Mapped[datetime | None] = mapped_column(DateTime)
    xp_awarded: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    perfect_bonus_awarded: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    correct_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    incorrect_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    speech_requests_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    exercise_ids_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    started_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.now())
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    attempts: Mapped[list["ExerciseAttempt"]] = relationship(
        back_populates="session", cascade="all, delete-orphan", order_by="ExerciseAttempt.id"
    )


class ExerciseAttempt(Base):
    """Idempotent per-exercise submission log within a lesson session."""

    __tablename__ = "exercise_attempts"
    __table_args__ = (UniqueConstraint("session_id", "idempotency_key", name="uq_attempt_idempotency"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(
        ForeignKey("lesson_sessions.id", ondelete="CASCADE"), nullable=False
    )
    exercise_id: Mapped[int] = mapped_column(ForeignKey("exercises.id", ondelete="CASCADE"), nullable=False)
    attempt_number: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    submitted_answer_json: Mapped[str] = mapped_column(Text, nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False)
    heart_deducted: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    feedback_message: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    correct_display: Mapped[str] = mapped_column(String(255), nullable=False, default="")
    idempotency_key: Mapped[str] = mapped_column(String(64), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, server_default=func.now())

    session: Mapped["LessonSession"] = relationship(back_populates="attempts")
