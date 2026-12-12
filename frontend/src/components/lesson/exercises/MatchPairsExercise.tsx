"use client";

import { motion } from "motion/react";
import React, { useEffect, useState } from "react";

import { playTilePop } from "@/lib/sound";
import type { AnswerPayload, Exercise } from "@/features/lesson/types";

export function MatchPairsExercise({
  exercise,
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
  const left = exercise.options.filter((option) => option.side === "left");
  const right = exercise.options.filter((option) => option.side === "right");
  const [selected, setSelected] = useState<Exercise["options"][number] | null>(null);
  const [pairs, setPairs] = useState<{ left_id: number; right_id: number }[]>([]);

  function choose(option: Exercise["options"][number]) {
    if (disabled) return;
    playTilePop(soundEnabled);
    const linked = pairs.find((pair) => pair.left_id === option.id || pair.right_id === option.id);
    if (linked) {
      setPairs(pairs.filter((pair) => pair !== linked));
      setSelected(null);
      onChange(null);
      return;
    }
    if (!selected || selected.side === option.side) {
      setSelected(selected?.id === option.id ? null : option);
      return;
    }
    const pair =
      option.side === "left"
        ? { left_id: option.id, right_id: selected.id }
        : { left_id: selected.id, right_id: option.id };
    const next = [...pairs, pair];
    setPairs(next);
    setSelected(null);
    if (next.length === left.length) onChange({ type: "match_pairs", pairs: next });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.altKey || event.ctrlKey || event.repeat) return;
      const option = [...left, ...right][Number(event.key) - 1];
      if (option) choose(option);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-5">
      <h1 className="text-2xl sm:text-[28px] font-black text-[rgb(var(--color-black-text))]">
        {exercise.prompt_instruction}
      </h1>
      <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">
        Pick one word from each side. Tap a pair to unlink it.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {[left, right].map((column, side) => (
          <div className="flex flex-col gap-3" key={side}>
            {column.map((option, index) => {
              const pairIndex = pairs.findIndex(
                (pair) => pair.left_id === option.id || pair.right_id === option.id,
              );
              const active = selected?.id === option.id || pairIndex >= 0;
              return (
                <motion.button
                  type="button"
                  key={option.id}
                  disabled={disabled}
                  aria-pressed={active}
                  whileTap={disabled ? undefined : { scale: 0.97 }}
                  onClick={() => choose(option)}
                  className={`flex min-h-14 items-center gap-2 rounded-2xl border-2 border-b-4 px-3 font-extrabold cursor-pointer disabled:cursor-default ${active ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]" : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"}`}
                >
                  <span className="hidden sm:inline text-xs opacity-70">
                    {index + 1 + (side ? left.length : 0)}
                  </span>
                  <span className="break-words min-w-0">{option.text}</span>
                  {pairIndex >= 0 && (
                    <span className="ml-auto text-xs font-black">
                      <span className="sr-only">Pair </span>
                      {String.fromCharCode(65 + pairIndex)}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
