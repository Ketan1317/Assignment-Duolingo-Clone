from threading import Lock
from time import monotonic

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from app.core.errors import AppError, error_response


class RequestLimits:
    """One-minute limits for the single-worker API."""

    def __init__(self) -> None:
        self._lock = Lock()
        self._window = -1
        self._counts: dict[str, int] = {}

    def charge(self, key: str, limit: int) -> None:
        with self._lock:
            window = int(monotonic() // 60)
            if window != self._window:
                self._counts.clear()
                self._window = window
            count = self._counts.get(key, 0)
            if count >= limit:
                raise AppError("RATE_LIMITED", "Too many requests. Try again in a minute.", 429)
            self._counts[key] = count + 1


request_limits = RequestLimits()


class LearnerRateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        path = request.url.path
        if not path.startswith("/api/") or request.method == "OPTIONS":
            return await call_next(request)

        mutation = request.method not in {"GET", "HEAD"}
        if not (mutation or path.startswith("/api/attempts/") or path.rstrip("/") == "/api/leaderboard"):
            return await call_next(request)
        try:
            peer = request.client.host if request.client else "unknown"
            request_limits.charge("learner-actions", 300)
            request_limits.charge(f"learner-actions:{peer}", 120)
        except AppError as error:
            response = error_response(error.status_code, error.code, error.message)
            response.headers["Retry-After"] = "60"
            return response
        return await call_next(request)
