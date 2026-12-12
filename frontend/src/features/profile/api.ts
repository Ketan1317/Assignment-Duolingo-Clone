import { apiRequest } from "@/lib/api-client";

import { ProfileResponseSchema } from "./schemas";
import type { ProfileResponse } from "./types";

export const profileApi = {
  getProfile: (): Promise<ProfileResponse> =>
    apiRequest({
      path: "/api/profile",
      method: "GET",
      outputSchema: ProfileResponseSchema,
    }),
};
