import logging
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from starlette.types import ASGIApp

from app.core.config import settings
from app.core.constants import SPEECH_MAX_REQUEST_BYTES
from app.core.database import SessionLocal
from app.core.errors import register_exception_handlers
from app.core.middleware import SpeechUploadLimitMiddleware
from app.core.rate_limit import LearnerRateLimitMiddleware
from app.routers import gamification, health, lesson, me, path
from app.seed import seed_database

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("duolingo.app")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if settings.auto_seed:
        with SessionLocal() as db:
            seed_database(db)
    yield


class CorsFastAPI(FastAPI):
    def build_middleware_stack(self) -> ASGIApp:
        # Wrap the built-in server error handler so even unexpected errors keep CORS headers.
        return CORSMiddleware(
            super().build_middleware_stack(),
            allow_origins=settings.cors_origins_list,
            allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
            if settings.environment.lower() != "production"
            else None,
            allow_credentials=False,
            allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            allow_headers=["Content-Type", "X-Request-Id"],
        )


app = CorsFastAPI(
    title=settings.app_name,
    version="1.1.0",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(SpeechUploadLimitMiddleware, max_body_bytes=SPEECH_MAX_REQUEST_BYTES)
app.add_middleware(LearnerRateLimitMiddleware)


@app.middleware("http")
async def request_context_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-Id") or str(uuid.uuid4())
    start = time.perf_counter()
    response = await call_next(request)
    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Request-Id"] = request_id
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    logger.info(
        "method=%s path=%s status=%s duration_ms=%s request_id=%s",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
        request_id,
    )
    return response


register_exception_handlers(app)

app.include_router(health.router)
app.include_router(me.router)
app.include_router(path.router)
app.include_router(lesson.router)
app.include_router(gamification.router)
