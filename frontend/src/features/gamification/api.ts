import { apiRequest } from "@/lib/api-client";

import {
  DevClockShiftRequestSchema,
  HeartRefillRequestSchema,
  HeartRefillResponseSchema,
  UserSettingsUpdateSchema,
  UserSummarySchema,
} from "./schemas";
import type { HeartRefillResponse, UserSettingsUpdate, UserSummary } from "./types";

export const gamificationApi = {
  getMe: (): Promise<UserSummary> =>
    apiRequest({
      path: "/api/me",
      method: "GET",
      outputSchema: UserSummarySchema,
    }),

  updateSettings: (payload: UserSettingsUpdate): Promise<UserSummary> =>
    apiRequest({
      path: "/api/me/settings",
      method: "PATCH",
      body: payload,
      inputSchema: UserSettingsUpdateSchema,
      outputSchema: UserSummarySchema,
    }),

  refillHearts: (method: "gems" | "practice"): Promise<HeartRefillResponse> =>
    apiRequest({
      path: "/api/hearts/refill",
      method: "POST",
      body: { method },
      inputSchema: HeartRefillRequestSchema,
      outputSchema: HeartRefillResponseSchema,
    }),

  shiftDevClock: (offsetDays = 1, reset = false): Promise<UserSummary> =>
    apiRequest({
      path: "/api/dev/clock",
      method: "POST",
      body: { offset_days: offsetDays, reset },
      inputSchema: DevClockShiftRequestSchema,
      outputSchema: UserSummarySchema,
    }),
};
