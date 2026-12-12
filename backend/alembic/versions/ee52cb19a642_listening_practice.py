"""Identify standalone listening exercises and attempts."""

import sqlalchemy as sa

from alembic import op

revision = "ee52cb19a642"
down_revision = "da4ea9175bc1"


def upgrade() -> None:
    for table in ("exercises", "lesson_sessions"):
        op.add_column(
            table, sa.Column("is_listening_practice", sa.Boolean(), server_default=sa.false(), nullable=False)
        )


def downgrade() -> None:
    op.execute(
        "UPDATE xp_transactions SET session_id = NULL WHERE session_id IN "
        "(SELECT id FROM lesson_sessions WHERE is_listening_practice)"
    )
    op.execute(
        "DELETE FROM exercise_attempts WHERE session_id IN "
        "(SELECT id FROM lesson_sessions WHERE is_listening_practice)"
    )
    op.execute("DELETE FROM lesson_sessions WHERE is_listening_practice")
    op.execute(
        "DELETE FROM exercise_options WHERE exercise_id IN "
        "(SELECT id FROM exercises WHERE is_listening_practice)"
    )
    op.execute("DELETE FROM exercises WHERE is_listening_practice")
    for table in ("lesson_sessions", "exercises"):
        op.drop_column(table, "is_listening_practice")
