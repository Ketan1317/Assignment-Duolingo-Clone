import { apiRequest, validateInput } from "@/lib/api-client";

import { LeaderboardQuerySchema, LeaderboardResponseSchema } from "./schemas";
import type { LeaderboardResponse } from "./types";

export const leaderboardApi = {
  getLeaderboard: async (limit = 25, offset = 0): Promise<LeaderboardResponse> => {
    const parsed = validateInput(LeaderboardQuerySchema, { limit, offset });
    return apiRequest({
      path: `/api/leaderboard?limit=${parsed.limit}&offset=${parsed.offset}`,
      method: "GET",
      outputSchema: LeaderboardResponseSchema,
    });
  },
};
