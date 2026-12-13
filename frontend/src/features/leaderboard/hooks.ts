import { useQuery } from "@tanstack/react-query";

import { leaderboardApi } from "./api";

export function useLeaderboardQuery(limit = 25, offset = 0, enabled = true) {
  return useQuery({
    queryKey: ["leaderboard", limit, offset],
    queryFn: () => leaderboardApi.getLeaderboard(limit, offset),
    enabled,
  });
}
