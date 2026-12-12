"""Gamification orchestration: user summary, XP/streak rewards, settings, profile, and dev clock."""

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.clock import Clock, OffsetClock, league_week_start
from app.core.errors import DevOnlyDisabledError
from app.models.gamification import XpTransaction
from app.models.user import User
from app.repositories.course_repo import CourseRepository
from app.repositories.gamification_repo import GamificationRepository
from app.repositories.user_repo import UserRepository
from app.schemas.gamification import DailyHistoryPoint, ProfileResponse
from app.schemas.user import AvatarConfig, UserSettingsUpdate, UserSummary, parse_avatar_config
from app.services.achievement_service import AchievementService
from app.services.hearts_service import HeartsService
from app.services.streak_service import StreakService


class GamificationService:
    """Owns learner summaries, completion rewards, profile history, and dev time shifting."""

    def __init__(
        self,
        db: Session,
        user_repo: UserRepository,
        course_repo: CourseRepository,
        gamification_repo: GamificationRepository,
        hearts_service: HeartsService,
        streak_service: StreakService,
        achievement_service: AchievementService,
        clock: Clock,
        environment: str,
    ) -> None:
        self._db = db
        self._user_repo = user_repo
        self._course_repo = course_repo
        self._gamification_repo = gamification_repo
        self._hearts = hearts_service
        self._streak = streak_service
        self._achievements = achievement_service
        self._clock = clock
        self._environment = environment

    def get_summary(self, user: User) -> UserSummary:
        hearts, _, next_heart_at = self._hearts.preview_regeneration(user)
        today = self._clock.today_for_tz(user.timezone)
        daily = self._gamification_repo.get_daily_activity(user.id, today)
        daily_xp = daily.xp_earned if daily else 0
        return self._to_summary(
            user,
            daily_xp,
            daily.lessons_completed if daily else 0,
            daily.best_accuracy if daily else 0,
            next_heart_at,
            hearts=hearts,
        )

    def weekly_xp(self, user: User) -> int:
        return self._gamification_repo.sum_weekly_xp(
            user.id, league_week_start(self._clock.today_for_tz("UTC"))
        )

    def _to_summary(
        self,
        user: User,
        daily_xp: int,
        daily_lessons: int,
        daily_best_accuracy: int,
        next_heart_at: datetime | None,
        hearts: int | None = None,
    ) -> UserSummary:
        return UserSummary(
            id=user.id,
            username=user.username,
            display_name=user.display_name,
            avatar_color=user.avatar_color,
            avatar_config=parse_avatar_config(user.avatar_config_json),
            total_xp=user.total_xp,
            weekly_xp=self.weekly_xp(user),
            daily_xp_goal=user.daily_xp_goal,
            daily_xp_earned=daily_xp,
            daily_goal_met=daily_xp >= user.daily_xp_goal,
            daily_lessons_completed=daily_lessons,
            daily_best_accuracy=daily_best_accuracy,
            current_streak=user.current_streak,
            longest_streak=user.longest_streak,
            last_activity_date=user.last_activity_date,
            hearts=user.hearts if hearts is None else hearts,
            max_hearts=user.max_hearts,
            next_heart_at=next_heart_at,
            gems=user.gems,
            league_name=user.league_name,
            timezone=user.timezone,
            sound_enabled=user.sound_enabled,
            animations_enabled=user.animations_enabled,
            motivational_messages_enabled=user.motivational_messages_enabled,
            listening_exercises_enabled=user.listening_exercises_enabled,
        )

    def update_settings(self, user: User, payload: UserSettingsUpdate) -> UserSummary:
        if payload.daily_xp_goal is not None:
            user.daily_xp_goal = payload.daily_xp_goal
        if payload.sound_enabled is not None:
            user.sound_enabled = payload.sound_enabled
        if payload.animations_enabled is not None:
            user.animations_enabled = payload.animations_enabled
        if payload.motivational_messages_enabled is not None:
            user.motivational_messages_enabled = payload.motivational_messages_enabled
        if payload.listening_exercises_enabled is not None:
            user.listening_exercises_enabled = payload.listening_exercises_enabled
        if payload.timezone is not None:
            user.timezone = payload.timezone

        today = self._clock.today_for_tz(user.timezone)
        daily = self._gamification_repo.get_daily_activity(user.id, today)
        if daily:
            daily.goal_met = daily.xp_earned >= user.daily_xp_goal

        self._db.commit()
        self._user_repo.refresh(user)
        return self.get_summary(user)

    def update_avatar(self, user: User, payload: AvatarConfig) -> UserSummary:
        """Persist validated custom character avatar configuration for the learner."""
        user.avatar_config_json = payload.model_dump_json()
        self._db.commit()
        self._user_repo.refresh(user)
        return self.get_summary(user)

    def record_completion_rewards(
        self,
        user: User,
        session_id: str,
        base_xp: int,
        perfect_bonus: int,
        accuracy_percent: int,
    ) -> tuple[bool, int, bool]:
        """Record XP ledger, daily XP rollup, and streak advancement within caller UoW."""
        today = self._clock.today_for_tz(user.timezone)

        existing_tx = self._gamification_repo.get_xp_transaction(session_id, "lesson_complete")
        if existing_tx:
            daily = self._gamification_repo.get_daily_activity(user.id, today)
            return False, daily.xp_earned if daily else 0, bool(daily and daily.goal_met)

        total_award = base_xp + perfect_bonus
        self._gamification_repo.add_xp_transaction(
            XpTransaction(user_id=user.id, session_id=session_id, amount=base_xp, source="lesson_complete")
        )
        if perfect_bonus > 0:
            self._gamification_repo.add_xp_transaction(
                XpTransaction(
                    user_id=user.id, session_id=session_id, amount=perfect_bonus, source="perfect_bonus"
                )
            )

        self._user_repo.add_xp(user, total_award)
        daily_xp, daily_goal_met = self._gamification_repo.record_daily_completion(
            user_id=user.id,
            activity_date=today,
            xp_earned=total_award,
            accuracy_percent=accuracy_percent,
            daily_xp_goal=user.daily_xp_goal,
        )

        streak_incremented = self._streak.apply_completion(user, today)
        self._user_repo.flush()
        return streak_incremented, daily_xp, daily_goal_met

    def get_profile(self, user: User) -> ProfileResponse:
        hearts, _, next_heart_at = self._hearts.preview_regeneration(user)
        today = self._clock.today_for_tz(user.timezone)
        daily = self._gamification_repo.get_daily_activity(user.id, today)
        summary = self._to_summary(
            user,
            daily.xp_earned if daily else 0,
            daily.lessons_completed if daily else 0,
            daily.best_accuracy if daily else 0,
            next_heart_at,
            hearts=hearts,
        )

        lessons_completed = self._user_repo.count_completed_lessons(user.id)
        total_lessons = self._course_repo.count_lessons()

        start_day = today - timedelta(days=6)
        rows = self._gamification_repo.list_daily_history(user.id, start_day)
        by_date = {r.activity_date: r for r in rows}

        history: list[DailyHistoryPoint] = []
        for offset in range(6, -1, -1):
            day = today - timedelta(days=offset)
            row = by_date.get(day)
            history.append(
                DailyHistoryPoint(
                    activity_date=day,
                    xp_earned=row.xp_earned if row else 0,
                    lessons_completed=row.lessons_completed if row else 0,
                    goal_met=bool(row and row.goal_met),
                )
            )

        achievements = self._achievements.list_user_achievements(user)
        return ProfileResponse(
            user=summary,
            joined_on=user.created_at.date(),
            lessons_completed=lessons_completed,
            total_lessons=total_lessons,
            weekly_history=history,
            achievements=achievements,
        )

    def shift_dev_clock(self, user: User, offset_days: int, reset: bool = False) -> UserSummary:
        if self._environment.lower() == "production":
            raise DevOnlyDisabledError()

        new_offset = self._gamification_repo.shift_clock_offset(offset_days=offset_days, reset=reset)
        self._db.commit()

        # Recompute summary directly under the updated offset clock
        shifted_clock = OffsetClock(delta=timedelta(days=new_offset))
        today = shifted_clock.today_for_tz(user.timezone)
        daily = self._gamification_repo.get_daily_activity(user.id, today)
        next_heart_at = self._hearts.regenerate_if_due(user)
        return self._to_summary(
            user,
            daily.xp_earned if daily else 0,
            daily.lessons_completed if daily else 0,
            daily.best_accuracy if daily else 0,
            next_heart_at,
        )
