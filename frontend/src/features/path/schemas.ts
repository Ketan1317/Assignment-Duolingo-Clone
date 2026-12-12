import { z } from "zod";

export const LessonNodeSchema = z.object({
  id: z.number().int(),
  skill_id: z.number().int(),
  order_index: z.number().int(),
  global_order: z.number().int(),
  title: z.string(),
  lesson_type: z.enum(["standard", "chest", "legendary"]),
  xp_reward: z.number().int(),
  status: z.enum(["locked", "available", "completed"]),
  best_accuracy: z.number().int(),
  crown_level: z.number().int(),
});

export const SkillPathSchema = z.object({
  id: z.number().int(),
  order_index: z.number().int(),
  title: z.string(),
  icon_name: z.string(),
  guidebook_tip: z.string().nullable(),
  completed_lessons: z.number().int(),
  total_lessons: z.number().int(),
  progress_percent: z.number().int(),
  crown_level: z.number().int(),
  lessons: z.array(LessonNodeSchema),
});

export const UnitPathSchema = z.object({
  id: z.number().int(),
  order_index: z.number().int(),
  level: z.number().int().min(1),
  chapter: z.number().int().min(1).max(7),
  title: z.string(),
  subtitle: z.string(),
  theme_color: z.string(),
  shadow_color: z.string(),
  completed_lessons: z.number().int(),
  total_lessons: z.number().int(),
  progress_percent: z.number().int(),
  skills: z.array(SkillPathSchema),
});

export const LearningPathResponseSchema = z.object({
  course_id: z.number().int(),
  course_code: z.string(),
  course_title: z.string(),
  flag_code: z.string(),
  current_level: z.number().int().min(1),
  units: z.array(UnitPathSchema),
});
