import { z } from "zod";

import {
  AnswerPayloadSchema,
  AnswerRequestSchema,
  AnswerResponseSchema,
  CompleteLessonResponseSchema,
  ExerciseOptionSchema,
  ExerciseSchema,
  ExerciseTypeSchema,
  LessonStartResponseSchema,
  SessionResumeResponseSchema,
} from "./schemas";

export type ExerciseType = z.infer<typeof ExerciseTypeSchema>;
export type ExerciseOption = z.infer<typeof ExerciseOptionSchema>;
export type Exercise = z.infer<typeof ExerciseSchema>;
export type LessonStartResponse = z.infer<typeof LessonStartResponseSchema>;
export type SessionResumeResponse = z.infer<typeof SessionResumeResponseSchema>;
export type AnswerPayload = z.infer<typeof AnswerPayloadSchema>;
export type AnswerRequest = z.infer<typeof AnswerRequestSchema>;
export type AnswerResponse = z.infer<typeof AnswerResponseSchema>;
export type CompleteLessonResponse = z.infer<typeof CompleteLessonResponseSchema>;
