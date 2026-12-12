from typing import Literal

from pydantic import BaseModel

from app.schemas.lesson import LessonType

LessonNodeStatus = Literal["locked", "available", "completed"]


class LessonNodeOut(BaseModel):
    id: int
    skill_id: int
    order_index: int
    global_order: int
    title: str
    lesson_type: LessonType
    xp_reward: int
    status: LessonNodeStatus
    best_accuracy: int
    crown_level: int


class SkillPathOut(BaseModel):
    id: int
    order_index: int
    title: str
    icon_name: str
    guidebook_tip: str | None
    completed_lessons: int
    total_lessons: int
    progress_percent: int
    crown_level: int
    lessons: list[LessonNodeOut]


class UnitPathOut(BaseModel):
    id: int
    order_index: int
    level: int
    chapter: int
    title: str
    subtitle: str
    theme_color: str
    shadow_color: str
    completed_lessons: int
    total_lessons: int
    progress_percent: int
    skills: list[SkillPathOut]


class LearningPathResponse(BaseModel):
    course_id: int
    course_code: str
    course_title: str
    flag_code: str
    current_level: int
    units: list[UnitPathOut]
