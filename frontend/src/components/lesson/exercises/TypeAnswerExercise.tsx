"use client";

import { Volume2 } from "lucide-react";
import React, { useRef } from "react";

import { speakSpanish } from "@/lib/sound";
import type { AnswerPayload, Exercise } from "@/features/lesson/types";

const SPANISH_ACCENTS = ["á", "é", "í", "ó", "ú", "ü", "ñ", "¿", "¡"];

export function TypeAnswerExercise({
  exercise,
  value,
  onChange,
  onSubmitShortcut,
  disabled,
  soundEnabled,
}: {
  exercise: Exercise;
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  onSubmitShortcut: () => void;
  disabled: boolean;
  soundEnabled: boolean;
}) {
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const textValue = value && "text" in value ? value.text : "";

  const insertAccent = (char: string) => {
    if (disabled) return;
    const el = inputRef.current;
    if (!el) {
      onChange({ type: "type_answer", text: textValue + char });
      return;
    }
    const start = el.selectionStart ?? textValue.length;
    const end = el.selectionEnd ?? textValue.length;
    const next = textValue.slice(0, start) + char + textValue.slice(end);
    onChange({ type: "type_answer", text: next });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl sm:text-[28px] font-black text-[rgb(var(--color-black-text))] leading-tight">
        {exercise.prompt_instruction}
      </h1>

      <div className="flex items-center gap-3">
        {exercise.prompt_audio_text && (
          <button
            type="button"
            onClick={() => speakSpanish(exercise.prompt_audio_text, soundEnabled)}
            className="w-11 h-11 rounded-xl bg-[rgb(var(--color-macaw))] text-white flex items-center justify-center shrink-0 hover:brightness-105 cursor-pointer"
            aria-label="Listen"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}
        <div>
          <p className="text-xl font-extrabold text-[rgb(var(--color-black-text))]">
            {exercise.prompt_text}
          </p>
          {exercise.hint_text && (
            <p className="text-xs font-bold text-[rgb(var(--color-wolf))] mt-0.5">
              Hint: {exercise.hint_text}
            </p>
          )}
        </div>
      </div>

      <textarea
        ref={inputRef}
        rows={3}
        disabled={disabled}
        value={textValue}
        placeholder="Type your translation here..."
        onChange={(e) => {
          const val = e.target.value;
          onChange(val.trim().length > 0 ? { type: "type_answer", text: val } : null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSubmitShortcut();
          }
        }}
        className="w-full rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] focus:bg-[rgb(var(--color-snow))] focus:border-[rgb(var(--color-sky-border))] focus:outline-none p-4 text-lg font-bold text-[rgb(var(--color-black-text))] placeholder:text-[rgb(var(--color-hare))] resize-none transition-colors"
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[rgb(var(--color-wolf))] mr-1">
          Accents:
        </span>
        {SPANISH_ACCENTS.map((ch) => (
          <button
            key={ch}
            type="button"
            disabled={disabled}
            onClick={() => insertAccent(ch)}
            className="w-9 h-9 rounded-xl border-2 border-b-4 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] font-extrabold text-sm text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] active:translate-y-[2px] cursor-pointer"
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
}
