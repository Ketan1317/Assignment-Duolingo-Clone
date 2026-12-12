"""Add persistent learner preferences, speech budget, and default learner guard."""

import sqlalchemy as sa

from alembic import op

revision = "81f63d90b27c"
down_revision = "f4a19c2e8b11"


def upgrade() -> None:
    bind = op.get_bind()
    default_count = bind.execute(
        sa.text("SELECT COUNT(*) FROM users WHERE is_default_learner = 1")
    ).scalar_one()
    if default_count > 1:
        raise RuntimeError(
            "Cannot add the single-default-learner constraint: multiple default learners exist. "
            "Review and reconcile those records before upgrading."
        )

    for column in (
        "animations_enabled",
        "motivational_messages_enabled",
        "listening_exercises_enabled",
    ):
        op.add_column(
            "users",
            sa.Column(column, sa.Boolean(), server_default=sa.true(), nullable=False),
        )

    op.create_index(
        "uq_users_single_default",
        "users",
        ["is_default_learner"],
        unique=True,
        sqlite_where=sa.text("is_default_learner = 1"),
    )
    op.create_table(
        "speech_daily_usage",
        sa.Column("usage_date", sa.Date(), primary_key=True),
        sa.Column("request_count", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.CheckConstraint("request_count >= 0", name="ck_speech_daily_usage_count"),
    )


def downgrade() -> None:
    op.drop_table("speech_daily_usage")
    op.drop_index("uq_users_single_default", table_name="users")
    for column in (
        "listening_exercises_enabled",
        "motivational_messages_enabled",
        "animations_enabled",
    ):
        op.drop_column("users", column)
