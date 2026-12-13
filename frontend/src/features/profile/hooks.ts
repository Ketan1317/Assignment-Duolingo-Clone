import { useQuery } from "@tanstack/react-query";

import { profileApi } from "./api";

export function useProfileQuery(enabled = true) {
  return useQuery({
    queryKey: ["profile"],
    queryFn: profileApi.getProfile,
    enabled,
  });
}
