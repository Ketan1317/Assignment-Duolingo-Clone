import { z } from "zod";

import {
  AvatarConfigSchema,
  DevClockShiftRequestSchema,
  HeartRefillRequestSchema,
  HeartRefillResponseSchema,
  UserSettingsUpdateSchema,
  UserSummarySchema,
} from "./schemas";

export type AvatarConfig = z.infer<typeof AvatarConfigSchema>;

export type DailyGoalOption = 10 | 20 | 30 | 50;
export type UserSummary = z.infer<typeof UserSummarySchema>;
export type UserSettingsUpdate = z.infer<typeof UserSettingsUpdateSchema>;
export type HeartRefillRequest = z.infer<typeof HeartRefillRequestSchema>;
export type HeartRefillResponse = z.infer<typeof HeartRefillResponseSchema>;
export type DevClockShiftRequest = z.infer<typeof DevClockShiftRequestSchema>;
