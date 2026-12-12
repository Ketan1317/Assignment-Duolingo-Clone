import { z } from "zod";

import { AchievementItemSchema, DailyHistoryPointSchema, ProfileResponseSchema } from "./schemas";

export type DailyHistoryPoint = z.infer<typeof DailyHistoryPointSchema>;
export type AchievementItem = z.infer<typeof AchievementItemSchema>;
export type ProfileResponse = z.infer<typeof ProfileResponseSchema>;
