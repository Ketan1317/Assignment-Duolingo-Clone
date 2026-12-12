import { z } from "zod";

import { AvatarConfigSchema } from "@/features/gamification/schemas";

export const LeaderboardQuerySchema = z.object({
  limit: z.number().int().min(1).max(100).default(25),
  offset: z.number().int().min(0).default(0),
});

export const LeaderboardEntrySchema = z.object({
  rank: z.number().int().positive(),
  user_id: z.number().int(),
  username: z.string(),
  display_name: z.string(),
  avatar_color: z.string(),
  avatar_config: AvatarConfigSchema.nullable().optional(),
  weekly_xp: z.number().int().nonnegative(),
  current_streak: z.number().int().nonnegative(),
  is_current_user: z.boolean(),
  zone: z.enum(["promotion", "safe", "demotion"]),
});

export const LeaderboardResponseSchema = z.object({
  league_name: z.string(),
  resets_in_days: z.number().int().nonnegative(),
  current_user_rank: z.number().int().positive().nullable().optional(),
  total_entries: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
  entries: z.array(LeaderboardEntrySchema),
});
