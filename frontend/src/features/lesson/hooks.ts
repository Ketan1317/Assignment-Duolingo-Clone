import { useMutation, useQueryClient } from "@tanstack/react-query";

import { lessonApi } from "./api";
import type { AnswerPayload } from "./types";

export function useLessonMutations() {
  const queryClient = useQueryClient();

  const submitAnswer = useMutation({
    mutationFn: ({
      attemptId,
      exerciseId,
      answer,
      idempotencyKey,
    }: {
      attemptId: string;
      exerciseId: number;
      answer: AnswerPayload;
      idempotencyKey: string;
    }) => lessonApi.submitAnswer(attemptId, exerciseId, answer, idempotencyKey),
    onSuccess: (response) => {
      if (!response.is_correct) void queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });

  const completeAttempt = useMutation({
    mutationFn: ({ attemptId, timed }: { attemptId: string; timed: boolean }) =>
      lessonApi.completeAttempt(attemptId, timed),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      void queryClient.invalidateQueries({ queryKey: ["path"] });
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  return { submitAnswer, completeAttempt };
}
