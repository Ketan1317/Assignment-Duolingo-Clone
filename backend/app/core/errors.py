"""Domain exceptions and centralized FastAPI JSON error handlers."""

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger("duolingo.errors")


class AppError(Exception):
    """Base application exception raised by services without FastAPI coupling."""

    def __init__(self, code: str, message: str, status_code: int) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


class DatabaseUnavailableError(AppError):
    def __init__(self) -> None:
        super().__init__("DB_UNAVAILABLE", "Database unavailable.", 503)


class NotFoundError(AppError):
    def __init__(self, message: str = "Requested resource was not found.") -> None:
        super().__init__(code="NOT_FOUND", message=message, status_code=404)


class LessonLockedError(AppError):
    def __init__(self, message: str = "This lesson is locked. Complete previous lessons first.") -> None:
        super().__init__(code="LESSON_LOCKED", message=message, status_code=403)


class OutOfHeartsError(AppError):
    def __init__(self, message: str = "You have no hearts left.") -> None:
        super().__init__(code="OUT_OF_HEARTS", message=message, status_code=409)


class AttemptNotActiveError(AppError):
    def __init__(self, message: str = "This lesson attempt is no longer active.") -> None:
        super().__init__(code="ATTEMPT_NOT_ACTIVE", message=message, status_code=409)


class LessonAlreadyCompletedError(AppError):
    def __init__(self, message: str = "This lesson attempt is already completed.") -> None:
        super().__init__(code="LESSON_ALREADY_COMPLETED", message=message, status_code=409)


class InsufficientGemsError(AppError):
    def __init__(self, message: str = "Not enough gems to refill hearts.") -> None:
        super().__init__(code="INSUFFICIENT_GEMS", message=message, status_code=409)


class ValidationDomainError(AppError):
    def __init__(self, message: str = "Invalid request input.") -> None:
        super().__init__(code="VALIDATION_ERROR", message=message, status_code=422)


class DevOnlyDisabledError(AppError):
    def __init__(self, message: str = "Dev clock endpoint is disabled in production.") -> None:
        super().__init__(code="DEV_ONLY_DISABLED", message=message, status_code=403)


class SpeechNotConfiguredError(AppError):
    def __init__(self, message: str = "Speech recognition is not configured on the server.") -> None:
        super().__init__(code="SPEECH_NOT_CONFIGURED", message=message, status_code=503)


class SpeechRateLimitError(AppError):
    def __init__(self, message: str = "Speech transcription is temporarily rate limited.") -> None:
        super().__init__(code="SPEECH_RATE_LIMIT", message=message, status_code=429)


class SpeechPayloadTooLargeError(AppError):
    def __init__(self, message: str = "Audio recording exceeds the maximum allowed size.") -> None:
        super().__init__(code="SPEECH_AUDIO_TOO_LARGE", message=message, status_code=413)


class PracticeRefillRequiredError(AppError):
    def __init__(self) -> None:
        super().__init__(
            code="PRACTICE_REQUIRED",
            message="Complete a heart practice session to restore a heart.",
            status_code=409,
        )


class SpeechValidationError(AppError):
    def __init__(
        self,
        code: str = "SPEECH_UNINTELLIGIBLE",
        message: str = "No clear speech was detected. Please try again.",
    ) -> None:
        super().__init__(code=code, message=message, status_code=422)


class SpeechProviderError(AppError):
    def __init__(self, message: str = "Speech recognition service is temporarily unavailable.") -> None:
        super().__init__(code="SPEECH_PROVIDER_ERROR", message=message, status_code=502)


def error_response(status_code: int, code: str, message: str) -> JSONResponse:
    """Build standard JSON error payload matching CLAUDE.md section 6."""
    return JSONResponse(status_code=status_code, content={"error": {"code": code, "message": message}})


def register_exception_handlers(app: FastAPI) -> None:
    """Attach unified error envelope handlers across domain, validation, SQL, and HTTP errors."""

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return error_response(exc.status_code, exc.code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_request: Request, exc: RequestValidationError) -> JSONResponse:
        first = exc.errors()[0] if exc.errors() else {"msg": "Invalid request payload"}
        return error_response(422, "VALIDATION_ERROR", str(first.get("msg", "Invalid request payload")))

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_exception(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
        code = "NOT_FOUND" if exc.status_code == 404 else "HTTP_ERROR"
        return error_response(exc.status_code, code, str(exc.detail))

    @app.exception_handler(SQLAlchemyError)
    async def handle_sqlalchemy_error(_request: Request, exc: SQLAlchemyError) -> JSONResponse:
        logger.exception("Database operation failed: %s", exc)
        return error_response(500, "INTERNAL_ERROR", "Database operation failed.")

    @app.exception_handler(Exception)
    async def handle_unhandled_error(_request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled error: %s", exc)
        return error_response(500, "INTERNAL_ERROR", "Internal server error.")
