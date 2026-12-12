import { useQuery } from "@tanstack/react-query";

import { pathApi } from "./api";

export function useLearningPathQuery() {
  return useQuery({
    queryKey: ["path"],
    queryFn: pathApi.getCoursePath,
  });
}
