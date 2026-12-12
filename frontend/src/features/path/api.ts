import { apiRequest } from "@/lib/api-client";

import { LearningPathResponseSchema } from "./schemas";
import type { LearningPathResponse } from "./types";

export const pathApi = {
  getCoursePath: (): Promise<LearningPathResponse> =>
    apiRequest({
      path: "/api/course/path",
      method: "GET",
      outputSchema: LearningPathResponseSchema,
    }),
};
