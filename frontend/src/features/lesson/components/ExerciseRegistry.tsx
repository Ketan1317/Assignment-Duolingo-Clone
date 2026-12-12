"use client";

import React from "react";

import { FillInBlankExercise } from "@/components/lesson/exercises/FillInBlankExercise";
import { MatchPairsExercise } from "@/components/lesson/exercises/MatchPairsExercise";
import { MultipleChoiceExercise } from "@/components/lesson/exercises/MultipleChoiceExercise";
import { TypeAnswerExercise } from "@/components/lesson/exercises/TypeAnswerExercise";
import { WordBankExercise } from "@/components/lesson/exercises/WordBankExercise";
import type { AnswerPayload, Exercise } from "@/features/lesson/types";

function assertNever(value: never): never {
  throw new Error(`Unhandled exercise type: ${String(value)}`);
}

export interface ExerciseRendererProps {
  exercise: Exercise;
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  onSubmitShortcut: () => void;
  disabled: boolean;
  soundEnabled: boolean;
}

export function ExerciseRegistry({
  exercise,
  value,
  onChange,
  onSubmitShortcut,
  disabled,
  soundEnabled,
}: ExerciseRendererProps) {
  switch (exercise.exercise_type) {
    case "multiple_choice":
      return (
        <MultipleChoiceExercise
          exercise={exercise}
          value={value}
          onChange={onChange}
          disabled={disabled}
          soundEnabled={soundEnabled}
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
    default:
      return assertNever(exercise.exercise_type);
  }
}
