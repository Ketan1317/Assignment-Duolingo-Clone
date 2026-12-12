from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_current_learner, get_lesson_service
from app.models.user import User
from app.schemas.lesson import (
    AnswerRequest,
    AnswerResponse,
    CompleteLessonResponse,
    LessonStartResponse,
    SessionResumeResponse,
)
from app.services.lesson_service import LessonService

router = APIRouter(prefix="/api", tags=["lesson-engine"])


@router.post("/lessons/{lesson_id}/attempts", response_model=LessonStartResponse)
def start_lesson_attempt(
    lesson_id: int,
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> LessonStartResponse:
    return service.start_lesson(user, lesson_id)


@router.post("/practice/attempts", response_model=LessonStartResponse)
def start_practice_attempt(
    timed: bool = Query(default=False),
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> LessonStartResponse:
    return service.start_practice_session(user, timed=timed)


@router.get("/attempts/{attempt_id}", response_model=SessionResumeResponse)
def resume_attempt_route(
    attempt_id: str,
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> SessionResumeResponse:
    return service.resume_attempt(user, attempt_id)


@router.post("/attempts/{attempt_id}/answers", response_model=AnswerResponse)
def submit_attempt_answer(
    attempt_id: str,
    payload: AnswerRequest,
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> AnswerResponse:
    return service.submit_answer(user, attempt_id, payload)


@router.post("/attempts/{attempt_id}/complete", response_model=CompleteLessonResponse)
def complete_lesson_attempt(
    attempt_id: str,
    timed: bool = Query(default=False),
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> CompleteLessonResponse:
    return service.complete_lesson(user, attempt_id, timed=timed)
