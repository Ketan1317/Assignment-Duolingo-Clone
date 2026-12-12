import { z } from "zod";

import { apiRequest, validateInput } from "@/lib/api-client";

import {
  AnswerRequestSchema,
  AnswerResponseSchema,
  AttemptIdSchema,
  CompleteLessonResponseSchema,
  LessonIdSchema,
  LessonStartResponseSchema,
  SessionResumeResponseSchema,
  SkipSpeakingResponseSchema,
  SpeechTranscribeResponseSchema,
  TimedSchema,
} from "./schemas";
import type {
  AnswerPayload,
  AnswerResponse,
  CompleteLessonResponse,
  LessonStartResponse,
  SessionResumeResponse,
  SkipSpeakingResponse,
  SpeechTranscribeResponse,
} from "./types";

export const lessonApi = {
  startLesson: async (
    lessonId: number,
    legendary = false,
    levelJump = false,
  ): Promise<LessonStartResponse> =>
    apiRequest({
      path: `/api/lessons/${validateInput(LessonIdSchema, lessonId)}/attempts?legendary=${validateInput(TimedSchema, legendary)}&level_jump=${validateInput(TimedSchema, levelJump)}`,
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

  startListening: () =>
    apiRequest({
      path: "/api/listening/attempts",
      method: "POST",
      outputSchema: LessonStartResponseSchema,
    }),

  abandonAttempt: (attemptId: string) =>
    apiRequest({
      path: `/api/attempts/${validateInput(AttemptIdSchema, attemptId)}/abandon`,
      method: "POST",
      body: {},
      outputSchema: z.object({ abandoned: z.literal(true) }),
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

  completeAttempt: async (attemptId: string): Promise<CompleteLessonResponse> =>
    apiRequest({
      path: `/api/attempts/${validateInput(AttemptIdSchema, attemptId)}/complete`,
      method: "POST",
      body: {},
      outputSchema: CompleteLessonResponseSchema,
    }),

  transcribeSpeech: async (
    attemptId: string,
    exerciseId: number,
    audioBlob: Blob,
  ): Promise<SpeechTranscribeResponse> => {
    const validAttempt = validateInput(AttemptIdSchema, attemptId);
    const validExercise = validateInput(LessonIdSchema, exerciseId);
    const formData = new FormData();
    formData.append("exercise_id", String(validExercise));
    formData.append("audio", audioBlob, "recording.webm");
    return apiRequest({
      path: `/api/attempts/${validAttempt}/speech/transcribe`,
      method: "POST",
      body: formData,
      outputSchema: SpeechTranscribeResponseSchema,
    });
  },

  skipSpeaking: async (attemptId: string, exerciseId: number): Promise<SkipSpeakingResponse> => {
    const validAttempt = validateInput(AttemptIdSchema, attemptId);
    const validExercise = validateInput(LessonIdSchema, exerciseId);
    return apiRequest({
      path: `/api/attempts/${validAttempt}/speaking/${validExercise}/skip`,
      method: "POST",
      body: {},
      outputSchema: SkipSpeakingResponseSchema,
    });
  },
};
