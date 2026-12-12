"""Single FastAPI dependency composition module for DB sessions, Clock, learner, and services."""

from datetime import timedelta

from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.clock import Clock, OffsetClock, SystemClock
from app.core.config import settings
from app.core.database import get_db
from app.core.errors import NotFoundError
from app.models.user import User
from app.repositories import (
    AttemptRepository,
    CourseRepository,
    GamificationRepository,
    LeaderboardRepository,
    UserRepository,
)
from app.services.achievement_service import AchievementService
from app.services.gamification_service import GamificationService
from app.services.hearts_service import HeartsService
from app.services.leaderboard_service import LeaderboardService
from app.services.lesson_service import LessonService
from app.services.path_service import PathService
from app.services.speech_service import DeepgramSpeechTranscriber, SpeechService, SpeechTranscriber
from app.services.streak_service import StreakService


def get_clock(db: Session = Depends(get_db)) -> Clock:
    """Resolve active Clock; in non-production, honors DB-persisted dev day offset."""
    if settings.environment.lower() == "production":
        return SystemClock()
    offset_days = GamificationRepository(db).get_clock_offset_days()
    if offset_days == 0:
        return SystemClock()
    return OffsetClock(delta=timedelta(days=offset_days))


def get_user_repo(db: Session = Depends(get_db)) -> UserRepository:
    return UserRepository(db)


def get_course_repo(db: Session = Depends(get_db)) -> CourseRepository:
    return CourseRepository(db)


def get_attempt_repo(db: Session = Depends(get_db)) -> AttemptRepository:
    return AttemptRepository(db)


def get_gamification_repo(db: Session = Depends(get_db)) -> GamificationRepository:
    return GamificationRepository(db)


def get_leaderboard_repo(db: Session = Depends(get_db)) -> LeaderboardRepository:
    return LeaderboardRepository(db)


def get_current_learner(user_repo: UserRepository = Depends(get_user_repo)) -> User:
    learner = user_repo.get_default_learner()
    if not learner:
        raise NotFoundError("Default learner not found; seed database first.")
    return learner


def get_hearts_service(
    db: Session = Depends(get_db),
    clock: Clock = Depends(get_clock),
) -> HeartsService:
    return HeartsService(db=db, clock=clock, regen_minutes=settings.heart_regen_minutes)


def get_achievement_service(
    user_repo: UserRepository = Depends(get_user_repo),
    gamification_repo: GamificationRepository = Depends(get_gamification_repo),
    clock: Clock = Depends(get_clock),
) -> AchievementService:
    return AchievementService(user_repo=user_repo, gamification_repo=gamification_repo, clock=clock)


def get_gamification_service(
    db: Session = Depends(get_db),
    user_repo: UserRepository = Depends(get_user_repo),
    course_repo: CourseRepository = Depends(get_course_repo),
    gamification_repo: GamificationRepository = Depends(get_gamification_repo),
    hearts_service: HeartsService = Depends(get_hearts_service),
    achievement_service: AchievementService = Depends(get_achievement_service),
    clock: Clock = Depends(get_clock),
) -> GamificationService:
    return GamificationService(
        db=db,
        user_repo=user_repo,
        course_repo=course_repo,
        gamification_repo=gamification_repo,
        hearts_service=hearts_service,
        streak_service=StreakService(),
        achievement_service=achievement_service,
        clock=clock,
        environment=settings.environment,
    )


def get_path_service(
    course_repo: CourseRepository = Depends(get_course_repo),
    user_repo: UserRepository = Depends(get_user_repo),
) -> PathService:
    return PathService(course_repo=course_repo, user_repo=user_repo)


def get_leaderboard_service(
    db: Session = Depends(get_db),
    leaderboard_repo: LeaderboardRepository = Depends(get_leaderboard_repo),
    clock: Clock = Depends(get_clock),
) -> LeaderboardService:
    return LeaderboardService(leaderboard_repo=leaderboard_repo, clock=clock, db=db)


def get_speech_transcriber() -> SpeechTranscriber:
    """Resolve the active speech-to-text backend provider cleanly for overrides in tests."""
    return DeepgramSpeechTranscriber(api_key=settings.deepgram_api_key)


def get_speech_service(
    db: Session = Depends(get_db),
    attempt_repo: AttemptRepository = Depends(get_attempt_repo),
    course_repo: CourseRepository = Depends(get_course_repo),
    gamification_repo: GamificationRepository = Depends(get_gamification_repo),
    transcriber: SpeechTranscriber = Depends(get_speech_transcriber),
) -> SpeechService:
    return SpeechService(
        db=db,
        attempt_repo=attempt_repo,
        course_repo=course_repo,
        gamification_repo=gamification_repo,
        clock=SystemClock(),
        transcriber=transcriber,
        model=settings.deepgram_model,
        daily_transcription_limit=settings.speech_daily_transcription_limit,
        learner_daily_limit=settings.speech_learner_daily_limit,
    )


def get_lesson_service(
    db: Session = Depends(get_db),
    course_repo: CourseRepository = Depends(get_course_repo),
    user_repo: UserRepository = Depends(get_user_repo),
    attempt_repo: AttemptRepository = Depends(get_attempt_repo),
    gamification_repo: GamificationRepository = Depends(get_gamification_repo),
    hearts_service: HeartsService = Depends(get_hearts_service),
    gamification_service: GamificationService = Depends(get_gamification_service),
    achievement_service: AchievementService = Depends(get_achievement_service),
    clock: Clock = Depends(get_clock),
    speech_service: SpeechService = Depends(get_speech_service),
) -> LessonService:
    return LessonService(
        db=db,
        course_repo=course_repo,
        user_repo=user_repo,
        attempt_repo=attempt_repo,
        gamification_repo=gamification_repo,
        hearts_service=hearts_service,
        gamification_service=gamification_service,
        achievement_service=achievement_service,
        clock=clock,
        speech_service=speech_service,
    )
