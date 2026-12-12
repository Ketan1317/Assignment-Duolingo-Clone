"""Backend-only Deepgram speech-to-text integration with injectable Protocol for testing."""

import logging
from dataclasses import dataclass
from typing import Any, Protocol

import httpx

from app.core.constants import (
    DEEPGRAM_COURSE_LANGUAGES,
    SPEECH_REQUEST_TIMEOUT_SECONDS,
)
from app.core.errors import SpeechNotConfiguredError, SpeechProviderError, SpeechValidationError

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
