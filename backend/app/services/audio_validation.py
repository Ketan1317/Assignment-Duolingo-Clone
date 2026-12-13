"""Validate audio bytes and measure the recording before sending it to speech recognition."""

import json
import logging
import math
import subprocess
from dataclasses import dataclass
from datetime import timedelta
from fractions import Fraction
from pathlib import Path
from tempfile import TemporaryDirectory

from hachoir.field import FieldError
from hachoir.metadata import extractMetadata
from hachoir.parser import guessParser
from hachoir.stream import StreamError, StringInputStream

from app.core.constants import SPEECH_MAX_RECORDING_SECONDS, SPEECH_PROBE_TIMEOUT_SECONDS
from app.core.errors import SpeechNotConfiguredError, SpeechValidationError

logger = logging.getLogger("duolingo.audio")

_DEMUXERS = {
    "audio/webm": "matroska",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/wave": "wav",
    "audio/mp4": "mov",
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
}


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


def _metadata_duration(audio_bytes: bytes) -> float | None:
    try:
        parser = guessParser(StringInputStream(audio_bytes))
        if parser is None:
            return None

        with parser:
            metadata = extractMetadata(parser, quality=1.0)
            duration = metadata.get("duration", default=0) if metadata is not None else None
        seconds = duration.total_seconds() if isinstance(duration, timedelta) else duration
        if isinstance(seconds, int | float) and math.isfinite(seconds) and seconds > 0:
            return float(seconds)
    except (ArithmeticError, EOFError, FieldError, LookupError, OSError, StreamError, TypeError, ValueError):
        return None
    return None


@dataclass
class _AudioTrack:
    sample_rate: int
    timestamp_resolution: float
    samples: int = 0
    first_timestamp: float = math.inf
    last_end: float = -math.inf

    def add_frame(self, samples: int, timestamp: str | None) -> None:
        self.samples += samples
        if timestamp is not None and timestamp != "N/A":
            start = float(timestamp)
            self.first_timestamp = min(self.first_timestamp, start)
            self.last_end = max(self.last_end, start + samples / self.sample_rate)

    def duration(self) -> float:
        # Sample time is exact. The timestamp span can round up by a container clock tick.
        timestamp_span = self.last_end - self.first_timestamp - self.timestamp_resolution
        return max(self.samples / self.sample_rate, timestamp_span)


def _invalid_duration() -> SpeechValidationError:
    return SpeechValidationError(
        code="SPEECH_INVALID_AUDIO",
        message="The audio recording could not be validated. Please record it again.",
    )


def _probe_duration(audio_bytes: bytes, demuxer: str) -> float:
    # WebM already supplies packet boundaries and timestamps. FFmpeg 8's
    # optional Opus parser can log an error even when every packet decodes.
    # Keep full decoding and reject any demuxer or decoder errors on stderr.
    input_options = ["-fflags", "+noparse+nofillin"] if demuxer == "matroska" else []
    try:
        # A local, seekable input also supports MP4 files whose metadata comes last.
        with TemporaryDirectory(prefix="duolingo-audio-") as directory:
            recording = Path(directory) / "recording"
            recording.write_bytes(audio_bytes)
            probe = subprocess.run(
                [
                    "ffprobe",
                    "-v",
                    "error",
                    "-protocol_whitelist",
                    "file",
                    "-max_alloc",
                    str(16 * 1024 * 1024),
                    "-threads",
                    "1",
                    "-f",
                    demuxer,
                    *input_options,
                    "-i",
                    str(recording),
                    "-select_streams",
                    "a",
                    "-show_entries",
                    "stream=index,sample_rate,time_base:frame=stream_index,nb_samples,best_effort_timestamp_time",
                    "-of",
                    "json",
                ],
                capture_output=True,
                timeout=SPEECH_PROBE_TIMEOUT_SECONDS,
                check=False,
            )
    except subprocess.TimeoutExpired as exc:
        raise _invalid_duration() from exc
    except OSError as exc:
        logger.error("Speech duration probe unavailable: %s", type(exc).__name__)
        raise SpeechNotConfiguredError("Audio validation is temporarily unavailable.") from exc

    if probe.returncode != 0 or probe.stderr.strip():
        raise _invalid_duration()

    try:
        output = json.loads(probe.stdout)
        tracks = {
            stream["index"]: _AudioTrack(
                sample_rate=int(stream["sample_rate"]),
                timestamp_resolution=min(float(Fraction(stream["time_base"])), 0.001),
            )
            for stream in output["streams"]
        }
        for frame in output["frames"]:
            tracks[frame["stream_index"]].add_frame(
                int(frame["nb_samples"]), frame.get("best_effort_timestamp_time")
            )
        seconds = max(track.duration() for track in tracks.values() if track.samples > 0)
    except (ArithmeticError, KeyError, TypeError, ValueError) as exc:
        raise _invalid_duration() from exc
    if not math.isfinite(seconds) or seconds <= 0:
        raise _invalid_duration()
    return seconds


def get_audio_duration_seconds(audio_bytes: bytes, content_type: str) -> float:
    """Require a matching container and a positive duration before transcribing."""
    if not _content_matches_type(audio_bytes, content_type):
        raise SpeechValidationError(
            code="SPEECH_INVALID_AUDIO",
            message="The recording is malformed or its file type does not match the audio content.",
        )

    # Streaming containers can omit the duration or give only a partial timeline.
    seconds = None if content_type in {"audio/webm", "audio/ogg"} else _metadata_duration(audio_bytes)
    if seconds is None:
        seconds = _probe_duration(audio_bytes, _DEMUXERS[content_type])

    if seconds > SPEECH_MAX_RECORDING_SECONDS:
        raise SpeechValidationError(
            code="SPEECH_AUDIO_TOO_LONG",
            message=f"Recordings must be {SPEECH_MAX_RECORDING_SECONDS} seconds or shorter.",
        )
    return seconds
