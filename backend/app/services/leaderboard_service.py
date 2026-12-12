from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.gamification import LeaderboardEntry, LeaderboardResponse


def get_leaderboard(db: Session, current_user: User) -> LeaderboardResponse:
    users = db.scalars(
        select(User)
        .where(User.league_name == current_user.league_name)
        .order_by(User.weekly_xp.desc(), User.total_xp.desc(), User.id.asc())
    ).all()

    total = len(users)
    entries: list[LeaderboardEntry] = []
    for idx, u in enumerate(users, start=1):
        if idx <= 3:
            zone = "promotion"
        elif total >= 6 and idx > total - 2:
            zone = "demotion"
        else:
            zone = "safe"

        entries.append(
            LeaderboardEntry(
                rank=idx,
                user_id=u.id,
                username=u.username,
                display_name=u.display_name,
                avatar_color=u.avatar_color,
                weekly_xp=u.weekly_xp,
                current_streak=u.current_streak,
                is_current_user=(u.id == current_user.id),
                zone=zone,  # type: ignore[arg-type]
            )
        )

    return LeaderboardResponse(
        league_name=current_user.league_name,
        resets_in_days=3,
        entries=entries,
    )
