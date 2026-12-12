from fastapi import APIRouter, Depends

from app.core.dependencies import get_path_service
from app.schemas.common import HealthResponse
from app.services.path_service import PathService

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check(service: PathService = Depends(get_path_service)) -> HealthResponse:
    return service.course_health()
