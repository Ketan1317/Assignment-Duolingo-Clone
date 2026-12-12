from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_learner, get_path_service
from app.models.user import User
from app.schemas.path import LearningPathResponse
from app.services.path_service import PathService

router = APIRouter(prefix="/api/course", tags=["learning-path"])


@router.get("/path", response_model=LearningPathResponse)
def fetch_learning_path(
    user: User = Depends(get_current_learner),
    service: PathService = Depends(get_path_service),
) -> LearningPathResponse:
    return service.get_learning_path(user)
