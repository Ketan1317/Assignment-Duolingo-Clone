from fastapi import APIRouter, Depends

from app.core.dependencies import get_course_repo
from app.core.errors import AppError
from app.repositories.course_repo import CourseRepository
from app.schemas.common import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check(course_repo: CourseRepository = Depends(get_course_repo)) -> HealthResponse:
    try:
        course_repo.ping()
        course_count = course_repo.count_courses()
        return HealthResponse(status="ok", db="connected", course_count=course_count)
    except Exception as exc:
        raise AppError("DB_UNAVAILABLE", "Database unavailable.", 503) from exc
