"""Backend-only Deepgram speech-to-text integration with injectable Protocol for testing."""

import logging
from dataclasses import dataclass
from typing import Any, Protocol

import httpx
from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.core.constants import (
    DEEPGRAM_COURSE_LANGUAGES,
    SPEECH_ALLOWED_CONTENT_TYPES,
    SPEECH_DAILY_TRANSCRIPTIONS_LIMIT,
    SPEECH_MAX_AUDIO_BYTES,
    SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT,
    SPEECH_MIN_AUDIO_BYTES,
    SPEECH_REQUEST_TIMEOUT_SECONDS,
)
from app.core.errors import (
    SpeechNotConfiguredError,
    SpeechPayloadTooLargeError,
    SpeechProviderError,
    SpeechRateLimitError,
    SpeechValidationError,
    ValidationDomainError,
)
from app.models.session import LessonSession
from app.repositories.attempt_repo import AttemptRepository
from app.repositories.course_repo import CourseRepository
from app.repositories.gamification_repo import GamificationRepository
from app.schemas.lesson import SpeechTranscribeResponse, attempt_exercises
from app.services.audio_validation import get_audio_duration_seconds

logger = logging.getLogger("duolingo.speech")


@dataclass(frozen=True)
class SpeechTranscriptionResult:
    """Normalized transcription response returned by a speech recognition provider."""

    transcript: str
    confidence: float
    language: str
    model: str


class SpeechTranscriber(Protocol):
    """Protocol seam allowing fake speech transcribers in automated tests."""

    def transcribe(
        self,
        audio_bytes: bytes,
        content_type: str,
        model: str,
        language: str,
    ) -> SpeechTranscriptionResult: ...


def resolve_course_speech_params(
    flag_code: str | None,
    target_language: str | None,
    default_model: str = "nova-2",
) -> tuple[str, str]:
    """Select the Deepgram model and BCP-47 language tag for the active course."""
    for candidate in (flag_code, target_language):
        if candidate:
            lang = DEEPGRAM_COURSE_LANGUAGES.get(candidate.strip().lower())
            if lang:
                return default_model, lang
    return default_model, "es"


class DeepgramSpeechTranscriber:
    """HTTP client calling Deepgram /v1/listen using the backend API key."""

    _ENDPOINT = "https://api.deepgram.com/v1/listen"

    def __init__(self, api_key: str | None) -> None:
        self._api_key = api_key.strip() if api_key else ""

    def transcribe(
        self,
        audio_bytes: bytes,
        content_type: str,
        model: str,
        language: str,
    ) -> SpeechTranscriptionResult:
        if not self._api_key:
            raise SpeechNotConfiguredError()

        try:
            with httpx.Client(timeout=SPEECH_REQUEST_TIMEOUT_SECONDS) as client:
                response = client.post(
                    self._ENDPOINT,
                    params={
                        "model": model,
                        "language": language,
                        "smart_format": "true",
                        "punctuate": "true",
                    },
                    headers={
                        "Authorization": f"Token {self._api_key}",
                        "Content-Type": content_type,
                    },
                    content=audio_bytes,
                )
        except httpx.TimeoutException as exc:
            logger.warning("Deepgram request timed out: %s", type(exc).__name__)
            raise SpeechProviderError("Speech recognition timed out. Please try again.") from exc
        except httpx.HTTPError as exc:
            logger.warning("Deepgram transport failure: %s", type(exc).__name__)
            raise SpeechProviderError() from exc

        if response.status_code == 401 or response.status_code == 403:
            logger.error("Deepgram authentication rejected request (status=%s)", response.status_code)
            raise SpeechNotConfiguredError("Speech service credentials are invalid.")

        if response.status_code >= 400:
            logger.warning("Deepgram error response (status=%s)", response.status_code)
            raise SpeechProviderError()

        try:
            data: dict[str, Any] = response.json()
            alternatives = data["results"]["channels"][0]["alternatives"]
            top = alternatives[0] if alternatives else {}
            transcript = str(top.get("transcript", "")).strip()
            confidence = float(top.get("confidence", 0.0) or 0.0)
        except (ValueError, KeyError, IndexError, TypeError) as exc:
            logger.warning("Unexpected Deepgram payload structure: %s", type(exc).__name__)
            raise SpeechProviderError("Received malformed speech recognition response.") from exc

        if not transcript:
            raise SpeechValidationError(
                code="SPEECH_UNINTELLIGIBLE",
                message="No clear speech was detected. Please speak clearly and try again.",
            )

        return SpeechTranscriptionResult(
            transcript=transcript,
            confidence=max(0.0, min(1.0, round(confidence, 3))),
            language=language,
            model=model,
        )


class SpeechService:
    """Validate speaking attempts, reserve transcription budgets, then call a provider."""

    def __init__(
        self,
        db: Session,
        attempt_repo: AttemptRepository,
        course_repo: CourseRepository,
        gamification_repo: GamificationRepository,
        clock: Clock,
        transcriber: SpeechTranscriber,
        model: str = "nova-2",
        daily_transcription_limit: int = SPEECH_DAILY_TRANSCRIPTIONS_LIMIT,
        learner_daily_limit: int = 20,
    ) -> None:
        self._db = db
        self._attempt_repo = attempt_repo
        self._course_repo = course_repo
        self._gamification_repo = gamification_repo
        self._clock = clock
        self._transcriber = transcriber
        self._model = model
        self._daily_transcription_limit = daily_transcription_limit
        self._learner_daily_limit = learner_daily_limit

    def transcribe_speaking_audio(
        self,
        session: LessonSession,
        exercise_id: int,
        audio_bytes: bytes,
        content_type: str,
    ) -> SpeechTranscribeResponse:
        exercise_ids = attempt_exercises.validate_json(session.exercise_ids_json, strict=True)
        exercise = self._course_repo.get_exercise_with_options(exercise_id)
        if exercise_id not in exercise_ids or not exercise or exercise.exercise_type != "speaking":
            raise ValidationDomainError(
                "Speech transcription is only valid for a speaking exercise in this attempt."
            )

        base_type = content_type.split(";")[0].strip().lower()
        if base_type not in SPEECH_ALLOWED_CONTENT_TYPES:
            raise SpeechValidationError(
                code="SPEECH_UNSUPPORTED_FORMAT",
                message="Unsupported audio format. Please record using your microphone.",
            )
        if len(audio_bytes) < SPEECH_MIN_AUDIO_BYTES:
            raise SpeechValidationError(
                code="SPEECH_EMPTY_AUDIO",
                message="No audio recorded. Speak clearly into your microphone and try again.",
            )
        if len(audio_bytes) > SPEECH_MAX_AUDIO_BYTES:
            raise SpeechPayloadTooLargeError()

        get_audio_duration_seconds(audio_bytes, base_type)

        attempt_count = self._attempt_repo.reserve_speech_request(
            session.id, SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT
        )
        if attempt_count is None:
            raise SpeechRateLimitError()
        today = self._clock.today_for_tz("UTC")
        learner_count = self._gamification_repo.reserve_learner_speech_usage(
            session.user_id, today, self._learner_daily_limit
        )
        if learner_count is None:
            self._db.rollback()
            raise SpeechRateLimitError("Your daily speech-transcription budget is exhausted.")
        daily_count = self._gamification_repo.reserve_daily_speech_usage(
            today, self._daily_transcription_limit
        )
        if daily_count is None:
            self._db.rollback()
            raise SpeechRateLimitError("The shared demo speech-transcription budget is exhausted for today.")

        self._db.commit()

        flag_code, target_language = self._course_repo.get_course_language_for_exercise(exercise_id)
        model, language = resolve_course_speech_params(flag_code, target_language, self._model)
        result = self._transcriber.transcribe(audio_bytes, base_type, model, language)
        return SpeechTranscribeResponse(
            transcript=result.transcript,
            confidence=result.confidence,
            language=result.language,
            model=result.model,
            remaining_attempts=SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT - attempt_count,
        )
