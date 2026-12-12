from fastapi import APIRouter, Depends, File, Form, Query, UploadFile
from pydantic import BaseModel

from app.core.constants import SPEECH_MAX_AUDIO_BYTES
from app.core.dependencies import get_current_learner, get_lesson_service
from app.core.errors import SpeechPayloadTooLargeError
from app.models.user import User
from app.schemas.lesson import (
    AnswerRequest,
    AnswerResponse,
    CompleteLessonResponse,
    LessonStartResponse,
    SessionResumeResponse,
    SkipSpeakingResponse,
    SpeechTranscribeResponse,
)
from app.services.lesson_service import LessonService


class AbandonResponse(BaseModel):
    abandoned: bool


router = APIRouter(prefix="/api", tags=["lesson-engine"])


@router.post("/lessons/{lesson_id}/attempts", response_model=LessonStartResponse)
def start_lesson_attempt(
    lesson_id: int,
    legendary: bool = Query(default=False),
    level_jump: bool = Query(default=False),
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> LessonStartResponse:
    return service.start_lesson(user, lesson_id, legendary=legendary, level_jump=level_jump)


@router.post("/practice/attempts", response_model=LessonStartResponse)
def start_practice_attempt(
    timed: bool = Query(default=False),
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> LessonStartResponse:
    return service.start_practice_session(user, timed=timed)


@router.post("/listening/attempts", response_model=LessonStartResponse)
def start_listening_attempt(
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> LessonStartResponse:
    return service.start_practice_session(user, listening=True)


@router.get("/attempts/{attempt_id}", response_model=SessionResumeResponse)
def resume_attempt_route(
    attempt_id: str,
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> SessionResumeResponse:
    return service.resume_attempt(user, attempt_id)


@router.post("/attempts/{attempt_id}/abandon", response_model=AbandonResponse)
def abandon_attempt(
    attempt_id: str,
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> AbandonResponse:
    service.abandon_attempt(user, attempt_id)
    return AbandonResponse(abandoned=True)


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
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> CompleteLessonResponse:
    return service.complete_lesson(user, attempt_id)


@router.post("/attempts/{attempt_id}/speech/transcribe", response_model=SpeechTranscribeResponse)
def transcribe_attempt_speech(
    attempt_id: str,
    exercise_id: int = Form(..., ge=1),
    audio: UploadFile = File(...),
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> SpeechTranscribeResponse:
    raw_bytes = audio.file.read(SPEECH_MAX_AUDIO_BYTES + 1)
    if len(raw_bytes) > SPEECH_MAX_AUDIO_BYTES:
        raise SpeechPayloadTooLargeError()
    return service.transcribe_speaking_audio(
        user=user,
        session_id=attempt_id,
        exercise_id=exercise_id,
        audio_bytes=raw_bytes,
        content_type=audio.content_type or "audio/webm",
    )


@router.post("/attempts/{attempt_id}/speaking/{exercise_id}/skip", response_model=SkipSpeakingResponse)
def skip_attempt_speaking(
    attempt_id: str,
    exercise_id: int,
    user: User = Depends(get_current_learner),
    service: LessonService = Depends(get_lesson_service),
) -> SkipSpeakingResponse:
    return service.skip_speaking_exercise(user, attempt_id, exercise_id)
