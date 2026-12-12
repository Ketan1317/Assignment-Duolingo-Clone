"""Track when each learner last entered a league week."""

import sqlalchemy as sa

from alembic import op

revision = "da4ea9175bc1"
down_revision = "c8f21e4a9b10"


def upgrade() -> None:
    op.add_column(
        "lesson_sessions", sa.Column("is_legendary", sa.Boolean(), server_default=sa.false(), nullable=False)
    )
    op.add_column("users", sa.Column("league_week", sa.Date(), nullable=True))


def downgrade() -> None:
    op.drop_column("lesson_sessions", "is_legendary")
    op.drop_column("users", "league_week")
