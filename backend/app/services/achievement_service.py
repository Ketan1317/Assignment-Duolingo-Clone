"""Achievement unlock evaluation and badge listing service."""

from app.core.clock import Clock
from app.models.gamification import UserAchievement
from app.models.user import User
from app.repositories.gamification_repo import GamificationRepository
from app.repositories.user_repo import UserRepository
from app.schemas.gamification import AchievementItem
from app.services.achievement_rules import ACHIEVEMENT_RULES, LearnerMetrics


class AchievementService:
    """Evaluates achievement rules against repository metrics without SQL coupling."""

    def __init__(
        self,
        user_repo: UserRepository,
        gamification_repo: GamificationRepository,
        clock: Clock,
    ) -> None:
        self._user_repo = user_repo
        self._gamification_repo = gamification_repo
        self._clock = clock

    def evaluate_and_unlock(self, user: User, is_perfect_lesson: bool = False) -> list[str]:
        completed_lessons = self._user_repo.count_completed_lessons(user.id)
        unit1_completed = self._user_repo.count_unit_completed_lessons(user.id, unit_order_index=1)
        perfect_count = self._user_repo.count_perfect_completed_lessons(user.id)
        if is_perfect_lesson and perfect_count == 0:
            perfect_count = 1

        metrics = LearnerMetrics(
            completed_lessons=completed_lessons,
            unit_1_completed=unit1_completed,
            perfect_lessons=perfect_count,
            total_xp=user.total_xp,
            longest_streak=user.longest_streak,
        )

        achievements = self._gamification_repo.list_achievements()
        existing_map = self._gamification_repo.get_user_achievements_map(user.id)

        newly_unlocked: list[str] = []
        now = self._clock.now_utc()
        for ach in achievements:
            rule = ACHIEVEMENT_RULES.get(ach.code)
            raw_progress = rule.progress(metrics) if rule else 0
            progress_val = min(raw_progress, ach.target_value)
            earned = rule.is_earned(metrics, ach.target_value) if rule else (progress_val >= ach.target_value)

            ua = existing_map.get(ach.id)
            if not ua:
                ua = UserAchievement(user_id=user.id, achievement_id=ach.id, progress_value=progress_val)
                self._gamification_repo.add_user_achievement(ua)
            else:
                ua.progress_value = max(ua.progress_value, progress_val)

            if ua.unlocked_at is None and (earned or ua.progress_value >= ach.target_value):
                ua.unlocked_at = now
                newly_unlocked.append(ach.title)

        return newly_unlocked

    def list_user_achievements(self, user: User) -> list[AchievementItem]:
        rows = self._gamification_repo.list_achievements_with_progress(user.id)
        return [
            AchievementItem(
                code=ach.code,
                title=ach.title,
                description=ach.description,
                category=ach.category,
                target_value=ach.target_value,
                progress_value=ua.progress_value if ua else 0,
                badge_color=ach.badge_color,
                unlocked=bool(ua and ua.unlocked_at is not None),
                unlocked_at=ua.unlocked_at if ua else None,
            )
            for ach, ua in rows
        ]
