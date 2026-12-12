"""Add the per-learner daily speech budget."""

import sqlalchemy as sa

from alembic import op

revision = "e2d8a41d740c"
down_revision = "81f63d90b27c"


def upgrade() -> None:
    op.create_table(
        "learner_speech_daily_usage",
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("usage_date", sa.Date(), primary_key=True),
        sa.Column("request_count", sa.Integer(), nullable=False),
        sa.CheckConstraint("request_count >= 0", name="ck_learner_speech_count"),
    )


def downgrade() -> None:
    op.drop_table("learner_speech_daily_usage")
