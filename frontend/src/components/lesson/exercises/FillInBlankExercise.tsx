"use client";

import { Volume2 } from "lucide-react";
import React, { useEffect } from "react";

import { CompanionCharacter } from "@/components/icons/DuoIcons";
import { playTilePop, speakSpanish } from "@/lib/sound";
import type { AnswerPayload, Exercise } from "@/features/lesson/types";

export function FillInBlankExercise({
  exercise,
  value,
  onChange,
  disabled,
  soundEnabled,
  feedbackStatus = null,
}: {
  exercise: Exercise;
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  disabled: boolean;
  soundEnabled: boolean;
  feedbackStatus?: "correct" | "incorrect" | null;
}) {
  const selectedId = value && "option_id" in value ? value.option_id : null;
  const selectedOpt = exercise.options.find((o) => o.id === selectedId);
  const parts = exercise.prompt_text.split("_____");

  useEffect(() => {
    if (disabled) return;
    const handleKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < exercise.options.length && !e.metaKey && !e.ctrlKey && !e.altKey) {
        playTilePop(soundEnabled);
        onChange({ type: "fill_in_blank", option_id: exercise.options[idx].id });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [disabled, exercise.options, onChange, soundEnabled]);

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] sm:text-[26px] font-black text-[rgb(var(--color-black-text))] leading-tight">
        {exercise.prompt_instruction}
      </h1>

      <div className="flex items-start gap-3.5">
        <CompanionCharacter variant="oscar" size={68} className="shrink-0 mt-1" />
        <div className="flex-1 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-3 flex-wrap text-lg sm:text-xl font-bold text-[rgb(var(--color-black-text))]">
            {exercise.prompt_audio_text && (
              <button
                type="button"
                onClick={() => speakSpanish(exercise.prompt_audio_text, soundEnabled)}
                className="w-9 h-9 rounded-xl bg-[rgb(var(--color-macaw))] text-white flex items-center justify-center shrink-0 hover:brightness-105 cursor-pointer"
                aria-label="Listen"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
            <span>{parts[0]}</span>
            <span
              className={`inline-flex items-center justify-center min-w-[92px] px-3 py-1 rounded-xl border-2 border-b-4 transition-colors ${
                selectedOpt
                  ? feedbackStatus === "correct"
                    ? "bg-[rgb(var(--color-sea-sponge))] border-[rgb(var(--color-owl))] text-[rgb(var(--color-tree-frog))]"
                    : feedbackStatus === "incorrect"
                      ? "bg-[rgb(var(--color-walking-fish))] border-[rgb(var(--color-cardinal))] text-[rgb(var(--color-fire-ant))]"
                      : "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
                  : "bg-[rgb(var(--color-snow))] border-dashed border-[rgb(var(--color-hare))] text-transparent"
              }`}
            >
              {selectedOpt ? selectedOpt.text : "blank"}
            </span>
            <span>{parts[1] ?? ""}</span>
          </div>
          {exercise.hint_text && (
            <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] pl-12">
              {exercise.hint_text}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {exercise.options.map((opt, idx) => {
          const isSelected = selectedId === opt.id;
          const cardClass = isSelected
            ? feedbackStatus === "correct"
              ? "bg-[rgb(var(--color-sea-sponge))] border-[rgb(var(--color-owl))] text-[rgb(var(--color-tree-frog))]"
              : feedbackStatus === "incorrect"
                ? "bg-[rgb(var(--color-walking-fish))] border-[rgb(var(--color-cardinal))] text-[rgb(var(--color-fire-ant))]"
                : "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
            : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]";
          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                playTilePop(soundEnabled);
                onChange({ type: "fill_in_blank", option_id: opt.id });
              }}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 border-b-4 font-bold text-[16px] transition-all cursor-pointer disabled:cursor-default ${cardClass}`}
            >
              <span className="w-6 h-6 rounded-md border border-[rgb(var(--color-swan))] text-xs font-black text-[rgb(var(--color-hare))] flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="flex-1 text-center pr-6">{opt.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
