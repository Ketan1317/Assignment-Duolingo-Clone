import json

from starlette.types import ASGIApp, Message, Receive, Scope, Send


class SpeechUploadLimitMiddleware:
    """Bound multipart speech request bodies before Starlette parses or spools uploads."""

    def __init__(self, app: ASGIApp, max_body_bytes: int) -> None:
        self.app = app
        self.max_body_bytes = max_body_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        is_speech_upload = (
            scope["type"] == "http"
            and scope["method"] == "POST"
            and scope["path"].startswith("/api/attempts/")
            and scope["path"].endswith("/speech/transcribe")
        )
        if not is_speech_upload:
            await self.app(scope, receive, send)
            return

        headers = dict(scope.get("headers", []))
        content_length = headers.get(b"content-length")
        if content_length:
            try:
                if int(content_length) > self.max_body_bytes:
                    await self._send_too_large(send)
                    return
            except ValueError:
                await self._send_too_large(send)
                return

        total_bytes = 0

        async def receive_with_limit() -> Message:
            nonlocal total_bytes
            message = await receive()
            if message["type"] == "http.request":
                total_bytes += len(message.get("body", b""))
                if total_bytes > self.max_body_bytes:
                    raise SpeechRequestBodyTooLarge()
            return message

        response_started = False

        async def track_response(message: Message) -> None:
            nonlocal response_started
            if message["type"] == "http.response.start":
                response_started = True
            await send(message)

        try:
            await self.app(scope, receive_with_limit, track_response)
        except SpeechRequestBodyTooLarge:
            if response_started:
                raise
            await self._send_too_large(send)

    async def _send_too_large(self, send: Send) -> None:
        body = json.dumps(
            {
                "error": {
                    "code": "SPEECH_AUDIO_TOO_LARGE",
                    "message": "Audio request exceeds the maximum allowed size.",
                }
            }
        ).encode()
        await send(
            {
                "type": "http.response.start",
                "status": 413,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(body)).encode()),
                ],
            }
        )
        await send({"type": "http.response.body", "body": body})


class SpeechRequestBodyTooLarge(Exception):
    """Internal control-flow signal for the request-body size middleware."""
