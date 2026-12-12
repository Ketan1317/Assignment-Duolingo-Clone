"""Allow speaking exercises and track per-attempt speech transcription usage."""

import sqlalchemy as sa

from alembic import op

revision = "c8f21e4a9b10"
down_revision = "b7ac823ef421"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "lesson_sessions",
        sa.Column("speech_requests_count", sa.Integer(), nullable=False, server_default="0"),
    )
    with op.batch_alter_table("exercises", schema=None) as batch_op:
        batch_op.drop_constraint("ck_exercise_type", type_="check")
        batch_op.create_check_constraint(
            "ck_exercise_type",
            "exercise_type IN ('multiple_choice','word_bank','match_pairs','fill_in_blank','type_answer','speaking')",
        )


def downgrade() -> None:
    with op.batch_alter_table("exercises", schema=None) as batch_op:
        batch_op.drop_constraint("ck_exercise_type", type_="check")
        batch_op.create_check_constraint(
            "ck_exercise_type",
            "exercise_type IN ('multiple_choice','word_bank','match_pairs','fill_in_blank','type_answer')",
        )
    op.drop_column("lesson_sessions", "speech_requests_count")
