"""Lesson session and exercise attempt persistence."""

from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session, selectinload

from app.models.session import ExerciseAttempt, LessonSession


class AttemptRepository:
    """Manages active lesson sessions and idempotent exercise answers."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def add_session(self, session_obj: LessonSession) -> None:
        self._db.add(session_obj)
        self._db.flush()

    def get_session_for_user(
        self,
        session_id: str,
        user_id: int,
        with_attempts: bool = False,
    ) -> LessonSession | None:
        stmt = select(LessonSession).where(
            LessonSession.id == session_id,
            LessonSession.user_id == user_id,
        )
        if with_attempts:
            stmt = stmt.options(selectinload(LessonSession.attempts))
        return self._db.scalar(stmt)

    def get_answer_by_idempotency(self, session_id: str, idempotency_key: str) -> ExerciseAttempt | None:
        return self._db.scalar(
            select(ExerciseAttempt).where(
                ExerciseAttempt.session_id == session_id,
                ExerciseAttempt.idempotency_key == idempotency_key,
            )
        )

    def add_answer_attempt(self, attempt: ExerciseAttempt) -> None:
        self._db.add(attempt)
        self._db.flush()

    def fail_if_active(self, session_id: str) -> None:
        self._db.execute(
            update(LessonSession)
            .where(LessonSession.id == session_id, LessonSession.status == "in_progress")
            .values(status="failed")
        )

    def abandon_if_active(self, session_id: str) -> None:
        self._db.execute(
            update(LessonSession)
            .where(LessonSession.id == session_id, LessonSession.status == "in_progress")
            .values(status="abandoned")
        )

    def reserve_speech_request(self, session_id: str, limit: int) -> int | None:
        return self._db.scalar(
            update(LessonSession)
            .where(
                LessonSession.id == session_id,
                LessonSession.status == "in_progress",
                LessonSession.speech_requests_count < limit,
            )
            .values(speech_requests_count=LessonSession.speech_requests_count + 1)
            .returning(LessonSession.speech_requests_count)
        )

    def mark_completed_if_active(
        self,
        session_id: str,
        xp_awarded: int,
        perfect_bonus_awarded: bool,
        completed_at: datetime,
    ) -> bool:
        """Conditionally transition an in_progress session to completed once."""
        result = self._db.execute(
            update(LessonSession)
            .where(
                LessonSession.id == session_id,
                LessonSession.status == "in_progress",
            )
            .values(
                status="completed",
                xp_awarded=xp_awarded,
                perfect_bonus_awarded=perfect_bonus_awarded,
                completed_at=completed_at,
            )
        )
        self._db.flush()
        return int(result.rowcount or 0) == 1
