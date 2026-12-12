import { z } from "zod";

export const AttemptIdSchema = z.uuid();
export const LessonIdSchema = z.number().int().positive();
export const TimedSchema = z.boolean();

export const ExerciseTypeSchema = z.enum([
  "multiple_choice",
  "word_bank",
  "match_pairs",
  "fill_in_blank",
  "type_answer",
  "speaking",
]);

export const LessonTypeSchema = z.enum(["standard", "chest", "legendary"]);

export const ExerciseOptionSchema = z.object({
  id: z.number().int(),
  order_index: z.number().int(),
  text: z.string(),
  side: z.enum(["left", "right"]).nullable().optional(),
  icon_hint: z.string().nullable().optional(),
});

export const ExerciseSchema = z.object({
  id: z.number().int(),
  order_index: z.number().int(),
  schema_version: z.literal(1).default(1),
  exercise_type: ExerciseTypeSchema,
  prompt_instruction: z.string(),
  prompt_text: z.string(),
  prompt_audio_text: z.string().nullable().optional(),
  hint_text: z.string().nullable().optional(),
  options: z.array(ExerciseOptionSchema),
});

export const LessonStartResponseSchema = z.object({
  session_id: AttemptIdSchema,
  lesson_id: z.number().int(),
  lesson_title: z.string(),
  lesson_type: LessonTypeSchema.default("standard"),
  is_practice_mode: z.boolean(),
  time_limit_seconds: z.number().int().nullable().optional(),
  hearts: z.number().int().nonnegative(),
  max_hearts: z.number().int().positive(),
  exercises: z.array(ExerciseSchema),
});

export const SessionResumeResponseSchema = z.object({
  time_limit_seconds: z.number().int().positive().nullable(),
  session_id: AttemptIdSchema,
  lesson_id: z.number().int(),
  lesson_title: z.string(),
  lesson_type: LessonTypeSchema.default("standard"),
  status: z.enum(["in_progress", "completed", "failed", "abandoned"]),
  is_practice_mode: z.boolean(),
  hearts: z.number().int().nonnegative(),
  max_hearts: z.number().int().positive(),
  completed_exercise_ids: z.array(z.number().int()),
  correct_count: z.number().int().nonnegative(),
  incorrect_count: z.number().int().nonnegative(),
  exercises: z.array(ExerciseSchema),
});

export const AnswerPayloadSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("multiple_choice"),
    option_id: z.number().int().positive(),
  }),
  z.object({
    type: z.literal("fill_in_blank"),
    option_id: z.number().int().positive(),
  }),
  z.object({
    type: z.literal("word_bank"),
    option_ids: z.array(z.number().int().positive()).min(1).max(64),
  }),
  z.object({
    type: z.literal("match_pairs"),
    pairs: z
      .array(
        z.object({
          left_id: z.number().int().positive(),
          right_id: z.number().int().positive(),
        }),
      )
      .min(1)
      .max(64),
  }),
  z.object({
    type: z.literal("type_answer"),
    text: z.string().min(1).max(255),
  }),
  z.object({
    type: z.literal("speaking"),
    transcript: z.string().min(1).max(300),
  }),
]);

export const SpeechTranscribeResponseSchema = z.object({
  transcript: z.string(),
  confidence: z.number(),
  language: z.string(),
  model: z.string(),
  remaining_attempts: z.number().int().nonnegative(),
});

export const SkipSpeakingResponseSchema = z.object({
  skipped: z.boolean(),
  exercise_id: z.number().int(),
  session_status: z.enum(["in_progress", "completed", "failed", "abandoned"]),
});

export const AnswerRequestSchema = z.object({
  exercise_id: z.number().int().positive(),
  answer: AnswerPayloadSchema,
  idempotency_key: z.string().min(4).max(64),
});

export const AnswerResponseSchema = z.object({
  is_correct: z.boolean(),
  correct_display: z.string(),
  feedback_message: z.string(),
  hearts_remaining: z.number().int().nonnegative(),
  session_status: z.enum(["in_progress", "completed", "failed", "abandoned"]),
});

export const CompleteLessonResponseSchema = z.object({
  session_id: AttemptIdSchema,
  xp_earned: z.number().int().nonnegative(),
  perfect_bonus: z.number().int().nonnegative(),
  total_xp: z.number().int().nonnegative(),
  weekly_xp: z.number().int().nonnegative(),
  daily_xp_earned: z.number().int().nonnegative(),
  daily_xp_goal: z.number().int().positive(),
  daily_goal_met: z.boolean(),
  accuracy_percent: z.number().int().nonnegative(),
  streak_incremented: z.boolean(),
  new_streak: z.number().int().nonnegative(),
  hearts_restored: z.number().int().nonnegative(),
  hearts: z.number().int().nonnegative(),
  unlocked_lesson_id: z.number().int().nullable(),
  newly_unlocked_achievements: z.array(z.string()),
});
