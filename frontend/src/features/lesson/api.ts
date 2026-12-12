import { apiRequest, validateInput } from "@/lib/api-client";

import {
  AnswerRequestSchema,
  AttemptIdSchema,
  LessonIdSchema,
  TimedSchema,
  AnswerResponseSchema,
  CompleteLessonResponseSchema,
  LessonStartResponseSchema,
  SessionResumeResponseSchema,
} from "./schemas";
import type {
  AnswerPayload,
  AnswerResponse,
  CompleteLessonResponse,
  LessonStartResponse,
  SessionResumeResponse,
} from "./types";

export const lessonApi = {
  startLesson: async (lessonId: number): Promise<LessonStartResponse> =>
    apiRequest({
      path: `/api/lessons/${validateInput(LessonIdSchema, lessonId)}/attempts`,
      method: "POST",
      body: {},
      outputSchema: LessonStartResponseSchema,
    }),

  startPractice: async (timed = false): Promise<LessonStartResponse> =>
    apiRequest({
      path: `/api/practice/attempts?timed=${validateInput(TimedSchema, timed)}`,
      method: "POST",
      body: {},
      outputSchema: LessonStartResponseSchema,
    }),

  resumeAttempt: async (attemptId: string): Promise<SessionResumeResponse> =>
    apiRequest({
      path: `/api/attempts/${validateInput(AttemptIdSchema, attemptId)}`,
      method: "GET",
      outputSchema: SessionResumeResponseSchema,
    }),

  submitAnswer: async (
    attemptId: string,
    exerciseId: number,
    answer: AnswerPayload,
    idempotencyKey: string,
  ): Promise<AnswerResponse> =>
    apiRequest({
      path: `/api/attempts/${validateInput(AttemptIdSchema, attemptId)}/answers`,
      method: "POST",
      body: { exercise_id: exerciseId, answer, idempotency_key: idempotencyKey },
      inputSchema: AnswerRequestSchema,
      outputSchema: AnswerResponseSchema,
    }),

  completeAttempt: async (attemptId: string, timed = false): Promise<CompleteLessonResponse> =>
    apiRequest({
      path: `/api/attempts/${validateInput(AttemptIdSchema, attemptId)}/complete?timed=${validateInput(TimedSchema, timed)}`,
      method: "POST",
      body: {},
      outputSchema: CompleteLessonResponseSchema,
    }),
};
