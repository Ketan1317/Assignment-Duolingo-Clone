import asyncio

from app.core.middleware import SpeechUploadLimitMiddleware


def test_speech_upload_body_limit_without_content_length():
    messages = [
        {"type": "http.request", "body": b"1234", "more_body": True},
        {"type": "http.request", "body": b"56", "more_body": False},
    ]
    responses = []

    async def receive():
        return messages.pop(0)

    async def send(message):
        responses.append(message)

    async def app(scope, receive, send):
        while (await receive()).get("more_body", False):
            pass

    middleware = SpeechUploadLimitMiddleware(app, max_body_bytes=5)
    scope = {
        "type": "http",
        "method": "POST",
        "path": "/api/attempts/test/speech/transcribe",
        "headers": [],
    }

    asyncio.run(middleware(scope, receive, send))

    assert responses[0]["status"] == 413
    assert b"SPEECH_AUDIO_TOO_LARGE" in responses[1]["body"]
