import json
import shutil
import subprocess
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from app.core.constants import (
    SPEECH_MAX_AUDIO_BYTES,
    SPEECH_MAX_RECORDING_SECONDS,
    SPEECH_MAX_REQUEST_BYTES,
    SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT,
)
from app.core.dependencies import get_speech_transcriber
from app.core.errors import SpeechNotConfiguredError, SpeechValidationError
from app.main import app
from app.services import audio_validation
from app.services.speech_service import DeepgramSpeechTranscriber

ORIGIN = "http://localhost:3000"
FAKE_WEBM = b"\x1a\x45\xdf\xa3A_OPUS" + bytes(512)


@pytest.fixture(scope="module")
def recordings(tmp_path_factory):
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        pytest.skip("FFmpeg is required to generate and inspect audio fixtures.")

    directory = tmp_path_factory.mktemp("speech-audio")

    def generate(name: str, seconds: float, *encoding: str) -> Path:
        path = directory / name
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-f",
                "lavfi",
                "-i",
                "sine=frequency=440:sample_rate=48000",
                "-t",
                str(seconds),
                *encoding,
                str(path),
            ],
            capture_output=True,
            check=True,
            timeout=20,
        )
        return path

    streaming_webm = generate("streaming.webm", 0.4, "-c:a", "libopus", "-live", "1")
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(streaming_webm)],
        capture_output=True,
        check=True,
        timeout=5,
    )
    assert "duration" not in json.loads(probe.stdout)["format"]

    return {
        "webm": streaming_webm.read_bytes(),
        "ogg": generate("recording.ogg", 0.4, "-c:a", "libopus").read_bytes(),
        "mp4": generate("recording.mp4", 0.4, "-c:a", "aac").read_bytes(),
        "mp3": generate("recording.mp3", 0.4, "-c:a", "libmp3lame").read_bytes(),
        "wav": generate("recording.wav", 0.4).read_bytes(),
        "limit_webm": generate(
            "limit.webm", SPEECH_MAX_RECORDING_SECONDS, "-c:a", "libopus", "-live", "1"
        ).read_bytes(),
        "long_webm": generate("long.webm", 11, "-c:a", "libopus", "-live", "1").read_bytes(),
        "gapped_webm": generate(
            "gapped.webm",
            12,
            "-af",
            "atrim=duration=0.4,asetpts='PTS+if(gte(T,0.2),11/TB,0)'",
            "-c:a",
            "libopus",
            "-live",
            "1",
        ).read_bytes(),
    }


@pytest.mark.parametrize("extension", ["webm", "ogg", "mp4", "mp3", "wav"])
def test_probe_measures_real_audio_without_metadata(recordings, monkeypatch, extension):
    monkeypatch.setattr(audio_validation, "_metadata_duration", lambda _: None)
    seconds = audio_validation.get_audio_duration_seconds(recordings[extension], f"audio/{extension}")
    assert seconds == pytest.approx(0.4, abs=0.03)


def test_streaming_webm_at_the_duration_limit_is_allowed(recordings):
    seconds = audio_validation.get_audio_duration_seconds(recordings["limit_webm"], "audio/webm")
    assert seconds == pytest.approx(SPEECH_MAX_RECORDING_SECONDS)


def test_truncated_streaming_webm_is_rejected(recordings):
    with pytest.raises(SpeechValidationError) as error:
        audio_validation.get_audio_duration_seconds(recordings["webm"][:-20], "audio/webm")
    assert error.value.code == "SPEECH_INVALID_AUDIO"


def test_streaming_webm_timestamp_gap_counts_toward_duration_limit(recordings):
    with pytest.raises(SpeechValidationError) as error:
        audio_validation.get_audio_duration_seconds(recordings["gapped_webm"], "audio/webm")
    assert error.value.code == "SPEECH_AUDIO_TOO_LONG"


def test_hachoir_missing_duration_returns_none(monkeypatch):
    class EmptyMetadata:
        def get(self, key, default=None):
            assert key == "duration"
            if default is None:
                raise ValueError("Metadata has no value 'duration' (index 0)")
            return default

    monkeypatch.setattr(audio_validation, "extractMetadata", lambda *args, **kwargs: EmptyMetadata())
    wav_bytes = (
        b"RIFF\x28\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00"
        b"\x40\x1f\x00\x00\x80\x3e\x00\x00\x02\x00\x10\x00data\x04\x00\x00\x00\0\0\0\0"
    )
    assert audio_validation._metadata_duration(wav_bytes) is None


@pytest.mark.parametrize(
    ("exception", "expected_error"),
    [
        (FileNotFoundError("ffprobe"), SpeechNotConfiguredError),
        (subprocess.TimeoutExpired("ffprobe", 5), SpeechValidationError),
    ],
)
def test_probe_failure_is_a_domain_error(monkeypatch, exception, expected_error):
    def fail(*args, **kwargs):
        raise exception

    monkeypatch.setattr(audio_validation.subprocess, "run", fail)
    with pytest.raises(expected_error):
        audio_validation.get_audio_duration_seconds(FAKE_WEBM, "audio/webm")


def _speaking_attempt(client):
    lesson = client.post("/api/lessons/1/attempts")
    assert lesson.status_code == 200
    session = lesson.json()
    exercise = next(ex for ex in session["exercises"] if ex["exercise_type"] == "speaking")
    return f"/api/attempts/{session['session_id']}/speech/transcribe", {"exercise_id": str(exercise["id"])}


def test_speech_validation_and_deepgram_with_streaming_webm(client, recordings, monkeypatch):
    provider_calls = []

    def provider(request: httpx.Request) -> httpx.Response:
        provider_calls.append(request)
        return httpx.Response(
            200,
            json={
                "results": {
                    "channels": [{"alternatives": [{"transcript": "Buenos días", "confidence": 0.98}]}]
                }
            },
        )

    http_client = httpx.Client
    monkeypatch.setattr(
        "app.services.speech_service.httpx.Client",
        lambda **kwargs: http_client(transport=httpx.MockTransport(provider), **kwargs),
    )
    app.dependency_overrides[get_speech_transcriber] = lambda: DeepgramSpeechTranscriber("test-only")
    path, data = _speaking_attempt(client)
    headers = {"Origin": ORIGIN}

    for audio, content_type, status, code in (
        (FAKE_WEBM, "audio/webm", 422, "SPEECH_INVALID_AUDIO"),
        (recordings["webm"], "audio/ogg", 422, "SPEECH_INVALID_AUDIO"),
        (recordings["long_webm"], "audio/webm", 422, "SPEECH_AUDIO_TOO_LONG"),
        (bytes(SPEECH_MAX_AUDIO_BYTES + 1), "audio/webm", 413, "SPEECH_AUDIO_TOO_LARGE"),
        (bytes(SPEECH_MAX_REQUEST_BYTES), "audio/webm", 413, "SPEECH_AUDIO_TOO_LARGE"),
    ):
        rejected = client.post(
            path, headers=headers, data=data, files={"audio": ("clip", audio, content_type)}
        )
        assert rejected.status_code == status
        assert rejected.json()["error"]["code"] == code
        assert rejected.headers["access-control-allow-origin"] == ORIGIN
    assert not provider_calls

    accepted = client.post(
        path, headers=headers, data=data, files={"audio": ("clip.webm", recordings["webm"], "audio/webm")}
    )
    assert accepted.status_code == 200
    assert accepted.headers["access-control-allow-origin"] == ORIGIN
    assert accepted.json()["transcript"] == "Buenos días"
    assert accepted.json()["remaining_attempts"] == SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT - 1
    assert len(provider_calls) == 1
    assert provider_calls[0].headers["content-type"] == "audio/webm"
    assert provider_calls[0].content == recordings["webm"]
    assert provider_calls[0].url.params["language"] == "es"


def test_unexpected_speech_errors_keep_cors_for_allowed_origins(client):
    fixtures_client = TestClient(app, raise_server_exceptions=False)
    path, data = _speaking_attempt(client)

    def broken_provider():
        raise RuntimeError("Unexpected speech failure")

    app.dependency_overrides[get_speech_transcriber] = broken_provider
    for origin in (ORIGIN, "https://unlisted.example"):
        response = fixtures_client.post(
            path,
            headers={"Origin": origin},
            data=data,
            files={"audio": ("clip.webm", FAKE_WEBM, "audio/webm")},
        )
        assert response.status_code == 500
        assert response.json()["error"]["code"] == "INTERNAL_ERROR"
        assert response.headers.get("access-control-allow-origin") == (ORIGIN if origin == ORIGIN else None)
