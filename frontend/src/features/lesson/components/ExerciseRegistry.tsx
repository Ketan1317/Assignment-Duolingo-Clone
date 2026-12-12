"use client";

import React from "react";

import { FillInBlankExercise } from "@/components/lesson/exercises/FillInBlankExercise";
import { MatchPairsExercise } from "@/components/lesson/exercises/MatchPairsExercise";
import { MultipleChoiceExercise } from "@/components/lesson/exercises/MultipleChoiceExercise";
import { SpeakingExercise } from "@/components/lesson/exercises/SpeakingExercise";
import { TypeAnswerExercise } from "@/components/lesson/exercises/TypeAnswerExercise";
import { WordBankExercise } from "@/components/lesson/exercises/WordBankExercise";
import type { AnswerPayload, Exercise } from "@/features/lesson/types";

function assertNever(value: never): never {
  throw new Error(`Unhandled exercise type: ${String(value)}`);
}

export interface ExerciseRendererProps {
  exercise: Exercise;
  listening?: boolean;
  sessionId?: string | null;
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  onSubmitShortcut: () => void;
  onSkipSpeaking?: () => void;
  disabled: boolean;
  soundEnabled: boolean;
  feedbackStatus?: "correct" | "incorrect" | null;
  isPreviousMistake?: boolean;
}

export function ExerciseRegistry({
  exercise,
  listening = false,
  sessionId = null,
  value,
  onChange,
  onSubmitShortcut,
  onSkipSpeaking,
  disabled,
  soundEnabled,
  feedbackStatus = null,
  isPreviousMistake = false,
}: ExerciseRendererProps) {
  switch (exercise.exercise_type) {
    case "multiple_choice":
      return (
        <MultipleChoiceExercise
          exercise={exercise}
          listening={listening}
          value={value}
          onChange={onChange}
          disabled={disabled}
          soundEnabled={soundEnabled}
          feedbackStatus={feedbackStatus}
          isPreviousMistake={isPreviousMistake}
        />
      );
    case "word_bank":
      return (
        <WordBankExercise
          exercise={exercise}
          value={value}
          onChange={onChange}
          disabled={disabled}
          soundEnabled={soundEnabled}
        />
      );
    case "match_pairs":
      return (
        <MatchPairsExercise
          key={exercise.id}
          exercise={exercise}
          value={value}
          onChange={onChange}
          disabled={disabled}
          soundEnabled={soundEnabled}
        />
      );
    case "fill_in_blank":
      return (
        <FillInBlankExercise
          exercise={exercise}
          value={value}
          onChange={onChange}
          disabled={disabled}
          soundEnabled={soundEnabled}
          feedbackStatus={feedbackStatus}
        />
      );
    case "type_answer":
      return (
        <TypeAnswerExercise
          exercise={exercise}
          value={value}
          onChange={onChange}
          onSubmitShortcut={onSubmitShortcut}
          disabled={disabled}
          soundEnabled={soundEnabled}
        />
      );
    case "speaking":
      return (
        <SpeakingExercise
          key={exercise.id}
          exercise={exercise}
          sessionId={sessionId}
          value={value}
          onChange={onChange}
          onSkipSpeaking={onSkipSpeaking}
          disabled={disabled}
          soundEnabled={soundEnabled}
          feedbackStatus={feedbackStatus}
        />
      );
    default:
      return assertNever(exercise.exercise_type);
  }
}
