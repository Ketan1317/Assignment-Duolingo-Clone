import { z } from "zod";

import { UserSummarySchema } from "@/features/gamification/schemas";

export const DailyHistoryPointSchema = z.object({
  activity_date: z.string(),
  xp_earned: z.number().int().nonnegative(),
  lessons_completed: z.number().int().nonnegative(),
  goal_met: z.boolean(),
});

export const AchievementItemSchema = z.object({
  code: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  target_value: z.number().int().positive(),
  progress_value: z.number().int().nonnegative(),
  badge_color: z.string(),
  unlocked: z.boolean(),
  unlocked_at: z.string().nullable(),
});

export const ProfileResponseSchema = z.object({
  user: UserSummarySchema,
  joined_on: z.iso.date().optional(),
  lessons_completed: z.number().int().nonnegative(),
  total_lessons: z.number().int().nonnegative(),
  weekly_history: z.array(DailyHistoryPointSchema),
  achievements: z.array(AchievementItemSchema),
});
