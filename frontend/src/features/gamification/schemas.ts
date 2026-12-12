import { z } from "zod";

export const DailyGoalOptionSchema = z.union([
  z.literal(10),
  z.literal(20),
  z.literal(30),
  z.literal(50),
]);

export const UserSummarySchema = z.object({
  id: z.number().int(),
  username: z.string(),
  display_name: z.string(),
  avatar_color: z.string(),
  total_xp: z.number().int().nonnegative(),
  weekly_xp: z.number().int().nonnegative(),
  daily_xp_goal: DailyGoalOptionSchema,
  daily_xp_earned: z.number().int().nonnegative(),
  daily_goal_met: z.boolean(),
  daily_lessons_completed: z.number().int().nonnegative(),
  daily_best_accuracy: z.number().int().nonnegative(),
  current_streak: z.number().int().nonnegative(),
  longest_streak: z.number().int().nonnegative(),
  last_activity_date: z.string().nullable(),
  hearts: z.number().int().nonnegative(),
  max_hearts: z.number().int().positive(),
  next_heart_at: z.iso.datetime({ local: true }).nullable(),
  gems: z.number().int().nonnegative(),
  league_name: z.string(),
  timezone: z.string(),
  sound_enabled: z.boolean(),
});

export const UserSettingsUpdateSchema = z.object({
  daily_xp_goal: DailyGoalOptionSchema.optional(),
  sound_enabled: z.boolean().optional(),
  timezone: z.string().min(1).max(64).optional(),
});

export const HeartRefillRequestSchema = z.object({
  method: z.enum(["gems", "practice"]),
});

export const HeartRefillResponseSchema = z.object({
  hearts: z.number().int().nonnegative(),
  max_hearts: z.number().int().positive(),
  gems: z.number().int().nonnegative(),
  next_heart_at: z.iso.datetime({ local: true }).nullable(),
});

export const DevClockShiftRequestSchema = z.object({
  offset_days: z.number().int().min(-30).max(30).default(1),
  reset: z.boolean().default(false),
});
