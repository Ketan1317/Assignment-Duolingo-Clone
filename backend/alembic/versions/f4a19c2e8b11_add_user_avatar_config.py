"""Add customizable avatar_config_json column to users."""

import sqlalchemy as sa

from alembic import op

revision = "f4a19c2e8b11"
down_revision = "ee52cb19a642"


def upgrade() -> None:
    op.add_column("users", sa.Column("avatar_config_json", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "avatar_config_json")
