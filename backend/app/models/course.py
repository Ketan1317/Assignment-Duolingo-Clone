from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Course(Base):
    """Language course (e.g., Spanish from English)."""

    __tablename__ = "courses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(16), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(80), nullable=False)
    source_language: Mapped[str] = mapped_column(String(40), nullable=False)
    target_language: Mapped[str] = mapped_column(String(40), nullable=False)
    flag_code: Mapped[str] = mapped_column(String(16), nullable=False)

    units: Mapped[list["Unit"]] = relationship(
        back_populates="course", cascade="all, delete-orphan", order_by="Unit.order_index"
    )


class Unit(Base):
    """Thematic unit banner grouping skills on the learning path."""

    __tablename__ = "units"
    __table_args__ = (UniqueConstraint("course_id", "order_index", name="uq_unit_course_order"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    course_id: Mapped[int] = mapped_column(ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(255), nullable=False)
    theme_color: Mapped[str] = mapped_column(String(16), nullable=False)
    shadow_color: Mapped[str] = mapped_column(String(16), nullable=False)

    course: Mapped["Course"] = relationship(back_populates="units")
    skills: Mapped[list["Skill"]] = relationship(
        back_populates="unit", cascade="all, delete-orphan", order_by="Skill.order_index"
    )


class Skill(Base):
    """Conceptual topic cluster within a unit."""

    __tablename__ = "skills"
    __table_args__ = (UniqueConstraint("unit_id", "order_index", name="uq_skill_unit_order"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    unit_id: Mapped[int] = mapped_column(ForeignKey("units.id", ondelete="CASCADE"), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    icon_name: Mapped[str] = mapped_column(String(40), nullable=False)
    guidebook_tip: Mapped[str | None] = mapped_column(Text, nullable=True)

    unit: Mapped["Unit"] = relationship(back_populates="skills")
    lessons: Mapped[list["Lesson"]] = relationship(
        back_populates="skill", cascade="all, delete-orphan", order_by="Lesson.order_index"
    )


class Lesson(Base):
    """Playable lesson node along the sequential learning path."""

    __tablename__ = "lessons"
    __table_args__ = (
        UniqueConstraint("skill_id", "order_index", name="uq_lesson_skill_order"),
        CheckConstraint("lesson_type IN ('standard','chest','legendary')", name="ck_lesson_type"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    skill_id: Mapped[int] = mapped_column(ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    global_order: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    lesson_type: Mapped[str] = mapped_column(String(24), nullable=False, default="standard")
    xp_reward: Mapped[int] = mapped_column(Integer, nullable=False, default=15)

    skill: Mapped["Skill"] = relationship(back_populates="lessons")
    exercises: Mapped[list["Exercise"]] = relationship(
        back_populates="lesson", cascade="all, delete-orphan", order_by="Exercise.order_index"
    )


class Exercise(Base):
    """Individual interactive prompt supporting all lesson exercise types including speaking."""

    __tablename__ = "exercises"
    __table_args__ = (
        UniqueConstraint("lesson_id", "order_index", name="uq_exercise_lesson_order"),
        CheckConstraint(
            "exercise_type IN ('multiple_choice','word_bank','match_pairs','fill_in_blank','type_answer','speaking')",
            name="ck_exercise_type",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    lesson_id: Mapped[int] = mapped_column(ForeignKey("lessons.id", ondelete="CASCADE"), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    exercise_type: Mapped[str] = mapped_column(String(24), nullable=False)
    is_listening_practice: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    prompt_instruction: Mapped[str] = mapped_column(String(160), nullable=False)
    prompt_text: Mapped[str] = mapped_column(Text, nullable=False)
    prompt_audio_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
    accepted_answers_json: Mapped[str] = mapped_column(Text, nullable=False)
    hint_text: Mapped[str | None] = mapped_column(Text, nullable=True)

    lesson: Mapped["Lesson"] = relationship(back_populates="exercises")
    options: Mapped[list["ExerciseOption"]] = relationship(
        back_populates="exercise", cascade="all, delete-orphan", order_by="ExerciseOption.order_index"
    )


class ExerciseOption(Base):
    """Option, word bank token, or match-pair item belonging to an exercise."""

    __tablename__ = "exercise_options"
    __table_args__ = (CheckConstraint("side IS NULL OR side IN ('left','right')", name="ck_option_side"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    exercise_id: Mapped[int] = mapped_column(ForeignKey("exercises.id", ondelete="CASCADE"), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    text: Mapped[str] = mapped_column(String(200), nullable=False)
    match_pair_key: Mapped[str | None] = mapped_column(String(80), nullable=True)
    side: Mapped[str | None] = mapped_column(String(10), nullable=True)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    icon_hint: Mapped[str | None] = mapped_column(String(40), nullable=True)

    exercise: Mapped["Exercise"] = relationship(back_populates="options")
