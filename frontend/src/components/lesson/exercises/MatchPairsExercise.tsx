"use client";

import { motion } from "motion/react";
import React, { useCallback, useEffect, useState } from "react";

import { playCorrectChime, playTilePop, playWrongTone } from "@/lib/sound";
import type { AnswerPayload, Exercise } from "@/types/api";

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
  const lefts = exercise.options.filter((o) => o.side === "left");
  const rights = exercise.options.filter((o) => o.side === "right");

  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Array<{ left_id: number; right_id: number }>>([]);
  const [wrongPair, setWrongPair] = useState<{ left: number; right: number } | null>(null);
  const [hadMistakes, setHadMistakes] = useState(false);

  const evaluatePair = (leftId: number, rightId: number) => {
    const leftOpt = lefts.find((o) => o.id === leftId);
    const rightOpt = rights.find((o) => o.id === rightId);
    if (!leftOpt || !rightOpt) return;

    const isMatch = Math.ceil(leftOpt.order_index / 2) === Math.ceil(rightOpt.order_index / 2);
    if (isMatch) {
      playCorrectChime(soundEnabled);
      const nextPairs = [...matchedPairs, { left_id: leftOpt.id, right_id: rightOpt.id }];
      setMatchedPairs(nextPairs);
      setSelectedLeft(null);
      setSelectedRight(null);
      if (nextPairs.length === lefts.length) {
        onChange({ pairs: nextPairs, had_mistakes: hadMistakes });
      }
    } else {
      playWrongTone(soundEnabled);
      setHadMistakes(true);
      setWrongPair({ left: leftOpt.id, right: rightOpt.id });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 420);
    }
  };

  const handleLeftClick = (leftId: number) => {
    if (disabled || wrongPair) return;
    playTilePop(soundEnabled);
    if (selectedLeft === leftId) {
      setSelectedLeft(null);
      return;
    }
    if (selectedRight !== null) {
      setSelectedLeft(leftId);
      evaluatePair(leftId, selectedRight);
    } else {
      setSelectedLeft(leftId);
    }
  };

  const handleRightClick = (rightId: number) => {
    if (disabled || wrongPair) return;
    playTilePop(soundEnabled);
    if (selectedRight === rightId) {
      setSelectedRight(null);
      return;
    }
    if (selectedLeft !== null) {
      setSelectedRight(rightId);
      evaluatePair(selectedLeft, rightId);
    } else {
      setSelectedRight(rightId);
    }
  };

  const matchedLeftIds = new Set(matchedPairs.map((p) => p.left_id));
  const matchedRightIds = new Set(matchedPairs.map((p) => p.right_id));

  const onKeyMatch = useCallback(
    (e: KeyboardEvent) => {
      if (disabled || wrongPair || e.metaKey || e.ctrlKey || e.altKey) return;
      const num = Number(e.key);
      if (num >= 1 && num <= lefts.length) {
        const opt = lefts[num - 1];
        if (opt && !matchedLeftIds.has(opt.id)) handleLeftClick(opt.id);
      } else if (num > lefts.length && num <= lefts.length + rights.length) {
        const opt = rights[num - lefts.length - 1];
        if (opt && !matchedRightIds.has(opt.id)) handleRightClick(opt.id);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled, wrongPair, selectedLeft, selectedRight, matchedPairs]
  );

  useEffect(() => {
    window.addEventListener("keydown", onKeyMatch);
    return () => window.removeEventListener("keydown", onKeyMatch);
  }, [onKeyMatch]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-[28px] font-black text-[rgb(var(--color-black-text))] leading-tight">
        {exercise.prompt_instruction}
      </h1>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="flex flex-col gap-3">
          {lefts.map((opt, idx) => {
            const matched = matchedLeftIds.has(opt.id);
            const selected = selectedLeft === opt.id;
            const isWrong = wrongPair?.left === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                disabled={disabled || matched}
                animate={isWrong ? { x: [-6, 6, -4, 4, 0] } : {}}
                transition={{ duration: 0.28 }}
                onClick={() => handleLeftClick(opt.id)}
                className={`h-[52px] px-3.5 rounded-xl border-2 border-b-4 flex items-center gap-2.5 font-bold text-[15px] transition-colors cursor-pointer disabled:cursor-default ${
                  matched
                    ? "opacity-40 bg-[rgb(var(--color-polar))] border-[rgb(var(--color-swan))] text-[rgb(var(--color-hare))]"
                    : isWrong
                    ? "bg-[rgb(var(--color-walking-fish))] border-[rgb(var(--color-cardinal))] text-[rgb(var(--color-fire-ant))]"
                    : selected
                    ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
                    : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                <span className="w-6 h-6 rounded-md border border-[rgb(var(--color-swan))] text-[11px] font-black text-[rgb(var(--color-hare))] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="truncate">{opt.text}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {rights.map((opt, idx) => {
            const matched = matchedRightIds.has(opt.id);
            const selected = selectedRight === opt.id;
            const isWrong = wrongPair?.right === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                disabled={disabled || matched}
                animate={isWrong ? { x: [-6, 6, -4, 4, 0] } : {}}
                transition={{ duration: 0.28 }}
                onClick={() => handleRightClick(opt.id)}
                className={`h-[52px] px-3.5 rounded-xl border-2 border-b-4 flex items-center gap-2.5 font-bold text-[15px] transition-colors cursor-pointer disabled:cursor-default ${
                  matched
                    ? "opacity-40 bg-[rgb(var(--color-polar))] border-[rgb(var(--color-swan))] text-[rgb(var(--color-hare))]"
                    : isWrong
                    ? "bg-[rgb(var(--color-walking-fish))] border-[rgb(var(--color-cardinal))] text-[rgb(var(--color-fire-ant))]"
                    : selected
                    ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
                    : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                <span className="w-6 h-6 rounded-md border border-[rgb(var(--color-swan))] text-[11px] font-black text-[rgb(var(--color-hare))] flex items-center justify-center shrink-0">
                  {lefts.length + idx + 1}
                </span>
                <span className="truncate">{opt.text}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
