import { useQuery } from "@tanstack/react-query";

import { profileApi } from "./api";

export function useProfileQuery() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: profileApi.getProfile,
  });
}
