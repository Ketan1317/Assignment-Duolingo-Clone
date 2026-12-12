"""Validate audio bytes and derive duration from their media container metadata."""

import math
from datetime import timedelta

from hachoir.metadata import extractMetadata
from hachoir.parser import guessParser
from hachoir.stream import StringInputStream

from app.core.constants import SPEECH_MAX_RECORDING_SECONDS
from app.core.errors import SpeechValidationError


def _content_matches_type(audio_bytes: bytes, content_type: str) -> bool:
    if content_type == "audio/webm":
        return audio_bytes.startswith(b"\x1a\x45\xdf\xa3") and (
            b"A_OPUS" in audio_bytes or b"A_VORBIS" in audio_bytes
        )
    if content_type == "audio/ogg":
        return audio_bytes.startswith(b"OggS") and (
            b"OpusHead" in audio_bytes or b"\x01vorbis" in audio_bytes or b"fLaC" in audio_bytes
        )
    if content_type in {"audio/wav", "audio/x-wav", "audio/wave"}:
        return audio_bytes.startswith(b"RIFF") and audio_bytes[8:12] == b"WAVE"
    if content_type == "audio/mp4":
        return len(audio_bytes) >= 12 and audio_bytes[4:8] == b"ftyp" and b"soun" in audio_bytes
    if content_type in {"audio/mpeg", "audio/mp3"}:
        return audio_bytes.startswith(b"ID3") or (
            len(audio_bytes) >= 2 and audio_bytes[0] == 0xFF and audio_bytes[1] & 0xE0 == 0xE0
        )
    return False


def get_audio_duration_seconds(audio_bytes: bytes, content_type: str) -> float:
    """Return duration only when the declared type matches a parseable audio container."""
    if not _content_matches_type(audio_bytes, content_type):
        raise SpeechValidationError(
            code="SPEECH_INVALID_AUDIO",
            message="The recording is malformed or its file type does not match the audio content.",
        )

    parser = guessParser(StringInputStream(audio_bytes))
    if parser is None:
        raise SpeechValidationError(
            code="SPEECH_INVALID_AUDIO",
            message="The audio recording could not be validated. Please record it again.",
        )

    try:
        with parser:
            metadata = extractMetadata(parser, quality=1.0)
    except (ArithmeticError, EOFError, IndexError, KeyError, OSError, TypeError, ValueError) as exc:
        raise SpeechValidationError(
            code="SPEECH_INVALID_AUDIO",
            message="The audio recording could not be validated. Please record it again.",
        ) from exc

    duration = metadata.get("duration") if metadata else None
    seconds = duration.total_seconds() if isinstance(duration, timedelta) else duration
    if not isinstance(seconds, (int, float)) or not math.isfinite(seconds) or seconds <= 0:
        raise SpeechValidationError(
            code="SPEECH_INVALID_AUDIO",
            message="The audio recording does not contain a valid duration.",
        )
    if seconds > SPEECH_MAX_RECORDING_SECONDS:
        raise SpeechValidationError(
            code="SPEECH_AUDIO_TOO_LONG",
            message=f"Recordings must be {SPEECH_MAX_RECORDING_SECONDS} seconds or shorter.",
        )
    return float(seconds)
