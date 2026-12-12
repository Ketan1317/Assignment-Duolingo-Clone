"""Store timed practice deadlines in UTC."""

import sqlalchemy as sa

from alembic import op

revision = "b7ac823ef421"
down_revision = "4a37fa7b1640"


def upgrade() -> None:
    op.add_column("lesson_sessions", sa.Column("deadline_at", sa.DateTime(), nullable=True))


def downgrade() -> None:
    op.drop_column("lesson_sessions", "deadline_at")
