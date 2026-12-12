from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.lesson import (
    AnswerRequest,
    AnswerResponse,
    CompleteLessonResponse,
    LessonStartResponse,
    SessionResumeResponse,
)
from app.services.gamification_service import get_default_learner
from app.services.lesson_service import (
    complete_lesson,
    resume_session,
    start_lesson,
    start_practice_session,
    submit_answer,
)

router = APIRouter(prefix="/api", tags=["lesson-engine"])


@router.post("/lessons/{lesson_id}/start", response_model=LessonStartResponse)
def start_lesson_route(lesson_id: int, db: Session = Depends(get_db)) -> LessonStartResponse:
    user = get_default_learner(db)
    return start_lesson(db, user, lesson_id)


@router.post("/practice/start", response_model=LessonStartResponse)
def start_practice_route(
    timed: bool = Query(default=False),
    db: Session = Depends(get_db),
) -> LessonStartResponse:
    user = get_default_learner(db)
    return start_practice_session(db, user, timed=timed)


@router.get("/sessions/{session_id}", response_model=SessionResumeResponse)
def resume_session_route(session_id: str, db: Session = Depends(get_db)) -> SessionResumeResponse:
    user = get_default_learner(db)
    return resume_session(db, user, session_id)


@router.post("/sessions/{session_id}/answer", response_model=AnswerResponse)
def submit_answer_route(
    session_id: str,
    payload: AnswerRequest,
    db: Session = Depends(get_db),
) -> AnswerResponse:
    user = get_default_learner(db)
    return submit_answer(db, user, session_id, payload)


@router.post("/sessions/{session_id}/complete", response_model=CompleteLessonResponse)
def complete_lesson_route(
    session_id: str,
    timed: bool = Query(default=False),
    db: Session = Depends(get_db),
) -> CompleteLessonResponse:
    user = get_default_learner(db)
    return complete_lesson(db, user, session_id, timed=timed)
