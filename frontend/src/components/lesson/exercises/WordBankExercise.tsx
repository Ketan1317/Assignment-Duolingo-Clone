"use client";

import { Volume2 } from "lucide-react";
import { motion } from "motion/react";
import React, { useEffect, useMemo } from "react";

import { DuoMascot } from "@/components/icons/DuoIcons";
import { playTilePop, speakSpanish } from "@/lib/sound";
import type { AnswerPayload, Exercise } from "@/types/api";

export function WordBankExercise({
  exercise,
  value,
  onChange,
  disabled,
  soundEnabled,
}: {
  exercise: Exercise;
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  disabled: boolean;
  soundEnabled: boolean;
}) {
  const selectedIds = useMemo(
    () => (value && "option_ids" in value ? value.option_ids : []),
    [value]
  );
  const optionsById = new Map(exercise.options.map((o) => [o.id, o]));

  const toggleAdd = (optionId: number) => {
    if (disabled || selectedIds.includes(optionId)) return;
    playTilePop(soundEnabled);
    const next = [...selectedIds, optionId];
    onChange({ option_ids: next });
  };

  const toggleRemove = (optionId: number) => {
    if (disabled) return;
    playTilePop(soundEnabled);
    const next = selectedIds.filter((id) => id !== optionId);
    onChange(next.length > 0 ? { option_ids: next } : null);
  };

  useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Backspace" && selectedIds.length > 0) {
        e.preventDefault();
        playTilePop(soundEnabled);
        const next = selectedIds.slice(0, -1);
        onChange(next.length > 0 ? { option_ids: next } : null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, onChange, selectedIds, soundEnabled]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-[28px] font-black text-[rgb(var(--color-black-text))] leading-tight">
        {exercise.prompt_instruction}
      </h1>

      {/* Mascot + Speech Bubble */}
      <div className="flex items-center gap-4">
        <DuoMascot mood="thinking" size={84} className="shrink-0" />
        <div className="relative rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] px-5 py-3.5 flex items-center gap-3 shadow-xs">
          <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rotate-45 bg-[rgb(var(--color-snow))] border-l-2 border-b-2 border-[rgb(var(--color-swan))]" />
          {exercise.prompt_audio_text && (
            <button
              type="button"
              onClick={() => speakSpanish(exercise.prompt_audio_text, soundEnabled)}
              className="w-9 h-9 rounded-xl bg-[rgb(var(--color-macaw))] text-white flex items-center justify-center shrink-0 hover:brightness-105 cursor-pointer"
              aria-label="Listen to phrase"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}
          <p className="text-[17px] font-bold text-[rgb(var(--color-black-text))]">
            {exercise.prompt_text}
          </p>
        </div>
      </div>

      {/* Ruled Answer Tray */}
      <div className="min-h-[116px] border-t-2 border-b-2 border-[rgb(var(--color-swan))] py-3 flex flex-wrap items-start content-start gap-2.5 relative">
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-b-2 border-[rgb(var(--color-swan))] opacity-60" />
        {selectedIds.map((oid) => {
          const opt = optionsById.get(oid);
          if (!opt) return null;
          return (
            <motion.button
              key={`tray-${oid}`}
              layoutId={`wb-chip-${exercise.id}-${oid}`}
              type="button"
              disabled={disabled}
              onClick={() => toggleRemove(oid)}
              className="relative z-10 h-[48px] px-4 rounded-xl border-2 border-b-4 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] text-[rgb(var(--color-black-text))] font-bold text-[16px] hover:bg-[rgb(var(--color-polar))] active:translate-y-[2px] cursor-pointer"
            >
              {opt.text}
            </motion.button>
          );
        })}
      </div>

      {/* Word Bank Pool (selected tiles leave empty gray placeholder slots) */}
      <div className="flex flex-wrap justify-center gap-2.5 pt-2">
        {exercise.options.map((opt) => {
          const isUsed = selectedIds.includes(opt.id);
          return (
            <div key={`slot-${opt.id}`} className="relative">
              {isUsed ? (
                <div className="h-[48px] px-4 rounded-xl bg-[rgb(var(--color-swan))] text-transparent font-bold text-[16px] select-none border-2 border-transparent">
                  {opt.text}
                </div>
              ) : (
                <motion.button
                  layoutId={`wb-chip-${exercise.id}-${opt.id}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleAdd(opt.id)}
                  className="h-[48px] px-4 rounded-xl border-2 border-b-4 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] text-[rgb(var(--color-black-text))] font-bold text-[16px] hover:bg-[rgb(var(--color-polar))] active:translate-y-[2px] cursor-pointer"
                >
                  {opt.text}
                </motion.button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
