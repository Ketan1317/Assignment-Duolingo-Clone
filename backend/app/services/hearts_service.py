"""Heart lifecycle rules: lazy timestamp regeneration, deductions, and gem refill."""

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.core.constants import HEART_REGEN_MINUTES, MAX_HEARTS, REFILL_GEM_COST
from app.core.errors import InsufficientGemsError, PracticeRefillRequiredError, ValidationDomainError
from app.models.user import User


def regenerate_hearts_pure(
    hearts: int,
    max_hearts: int,
    last_heart_lost_at: datetime | None,
    now_utc: datetime,
    regen_minutes: int = HEART_REGEN_MINUTES,
) -> tuple[int, datetime | None, datetime | None]:
    """Pure heart regeneration math returning (new_hearts, new_last_lost_at, next_heart_at)."""
    interval = timedelta(minutes=regen_minutes)

    if hearts >= max_hearts:
        return max_hearts, None, None

    if last_heart_lost_at is None:
        return hearts, now_utc, now_utc + interval

    elapsed = now_utc - last_heart_lost_at
    gained = max(0, int(elapsed // interval))
    if gained > 0:
        new_hearts = min(max_hearts, hearts + gained)
        if new_hearts >= max_hearts:
            return max_hearts, None, None
        new_anchor = last_heart_lost_at + (interval * gained)
        return new_hearts, new_anchor, new_anchor + interval

    return hearts, last_heart_lost_at, last_heart_lost_at + interval


class HeartsService:
    """Owns heart regeneration, mistake penalties, practice restores, and gem refills."""

    def __init__(self, db: Session, clock: Clock, regen_minutes: int = HEART_REGEN_MINUTES) -> None:
        self._db = db
        self._clock = clock
        self._regen_minutes = regen_minutes

    def preview_regeneration(self, user: User) -> tuple[int, datetime | None, datetime | None]:
        return regenerate_hearts_pure(
            hearts=user.hearts,
            max_hearts=user.max_hearts or MAX_HEARTS,
            last_heart_lost_at=user.last_heart_lost_at,
            now_utc=self._clock.now_utc(),
            regen_minutes=self._regen_minutes,
        )

    def regenerate_if_due(self, user: User) -> datetime | None:
        new_hearts, new_anchor, next_at = self.preview_regeneration(user)
        if new_hearts != user.hearts or new_anchor != user.last_heart_lost_at:
            user.hearts = new_hearts
            user.last_heart_lost_at = new_anchor
            self._db.flush()
        return next_at

    def deduct_heart(self, user: User) -> bool:
        """Deduct 1 heart on mistake; return True if a heart was deducted."""
        if user.hearts <= 0:
            user.hearts = 0
            return False
        user.hearts -= 1
        if user.last_heart_lost_at is None:
            user.last_heart_lost_at = self._clock.now_utc()
        self._db.flush()
        return True

    def refill(self, user: User, method: str, gem_cost: int = REFILL_GEM_COST) -> datetime | None:
        if method == "practice":
            raise PracticeRefillRequiredError()
        return self.refill_with_gems(user, gem_cost=gem_cost)

    def restore_after_completed_practice(self, user: User) -> bool:
        self.regenerate_if_due(user)
        if user.hearts >= user.max_hearts:
            return False
        user.hearts += 1
        if user.hearts >= user.max_hearts:
            user.last_heart_lost_at = None
        return True

    def refill_with_gems(self, user: User, gem_cost: int = REFILL_GEM_COST) -> datetime | None:
        self.regenerate_if_due(user)
        if user.hearts >= user.max_hearts:
            raise ValidationDomainError("Hearts are already full.")
        if user.gems < gem_cost:
            raise InsufficientGemsError("Not enough gems to refill hearts.")
        user.gems -= gem_cost
        user.hearts = user.max_hearts
        user.last_heart_lost_at = None
        self._db.commit()
        self._db.refresh(user)
        return None
