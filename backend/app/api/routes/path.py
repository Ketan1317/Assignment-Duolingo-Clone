from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.path import LearningPathResponse
from app.services.gamification_service import get_default_learner
from app.services.path_service import get_learning_path

router = APIRouter(prefix="/api/course", tags=["learning-path"])


@router.get("/path", response_model=LearningPathResponse)
def fetch_learning_path(db: Session = Depends(get_db)) -> LearningPathResponse:
    user = get_default_learner(db)
    return get_learning_path(db, user)
