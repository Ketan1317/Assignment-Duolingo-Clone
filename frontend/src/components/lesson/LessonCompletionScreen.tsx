"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

import {
  DuoMascot,
  LightningBoltIcon,
  StreakFlameIcon,
  TargetBullseyeIcon,
} from "@/components/icons/DuoIcons";
import { Button } from "@/components/ui/Button";
import { LessonReviewModal } from "@/components/lesson/LessonReviewModal";
import type { ReviewItem } from "@/features/lesson/lessonReducer";
import type { CompleteLessonResponse } from "@/features/lesson/types";

function AnimatedXpCounter({ target }: { target: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame = 0;
    const steps = 18;
    const id = setInterval(() => {
      frame += 1;
      setDisplay(Math.round((target * frame) / steps));
      if (frame >= steps) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [target]);
  return <span>+{display}</span>;
}

export function LessonCompletionScreen({
  completion,
  lessonTitle,
  mode,
  timed,
  legendary,
  reviewLog,
  reviewOpen,
  soundEnabled,
  onReviewOpenChange,
  onContinue,
}: {
  completion: CompleteLessonResponse;
  lessonTitle: string;
  mode: "standard" | "practice" | "listening";
  timed: boolean;
  legendary: boolean;
  reviewLog: ReviewItem[];
  reviewOpen: boolean;
  soundEnabled: boolean;
  onReviewOpenChange: (open: boolean) => void;
  onContinue: () => void;
}) {
  let completionTitle = "Lesson Complete!";
  if (mode === "listening") completionTitle = "Listening Challenge Complete!";
  else if (legendary) completionTitle = "Legendary Earned!";
  else if (timed) completionTitle = "XP Blitz Complete!";
  else if (mode === "practice") {
    completionTitle = completion.hearts_restored > 0 ? "Heart Restored!" : "Practice Complete!";
  }
  const accuracyTag =
    completion.accuracy_percent === 100
      ? "AMAZING!"
      : completion.accuracy_percent >= 80
        ? "GREAT!"
        : "NICE!";

  return (
    <div className="min-h-dvh flex flex-col justify-between bg-[rgb(var(--color-snow))] overflow-hidden">
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-xl w-full text-center relative">
          <motion.div
            initial={{ scale: 0.72, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.45 }}
            className="flex justify-center mb-4"
          >
            <DuoMascot mood="celebrate" size={140} />
          </motion.div>

          <h1 className="text-3xl sm:text-4xl font-black text-[rgb(var(--color-bee))] mb-2">
            {completionTitle}
          </h1>
          <p className="text-[rgb(var(--color-wolf))] font-bold mb-8">
            {lessonTitle} •{" "}
            {completion.daily_goal_met
              ? "Daily XP Goal Reached!"
              : `${completion.daily_xp_earned}/${completion.daily_xp_goal} Daily XP`}
          </p>

          <div className="grid grid-cols-3 gap-3.5 mb-6 max-w-lg mx-auto">
            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border-2 border-[rgb(var(--color-bee))] bg-[rgb(var(--color-bee))] p-0.5"
            >
              <p className="text-[11px] font-black uppercase text-[#777777] py-1 tracking-wider">
                XP Earned
              </p>
              <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[rgb(var(--color-bee))] flex items-center justify-center gap-1.5">
                <LightningBoltIcon className="w-6 h-6" />
                <AnimatedXpCounter target={completion.xp_earned} />
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border-2 border-[rgb(var(--color-owl))] bg-[rgb(var(--color-owl))] p-0.5"
            >
              <p className="text-[11px] font-black uppercase text-white py-1 tracking-wider">
                {accuracyTag}
              </p>
              <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[rgb(var(--color-owl))] flex items-center justify-center gap-1.5">
                <TargetBullseyeIcon className="w-6 h-6" />
                <span>{completion.accuracy_percent}%</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border-2 border-[rgb(var(--color-fox))] bg-[rgb(var(--color-fox))] p-0.5"
            >
              <p className="text-[11px] font-black uppercase text-white py-1 tracking-wider">
                Streak
              </p>
              <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[rgb(var(--color-fox))] flex items-center justify-center gap-1.5">
                <StreakFlameIcon active className="w-5 h-6" />
                <span>{completion.new_streak}</span>
              </div>
            </motion.div>
          </div>

          {completion.newly_unlocked_achievements.length > 0 && (
            <div className="max-w-lg mx-auto rounded-2xl border-2 border-[rgb(var(--color-beetle))] bg-[#F8EEFF] dark:bg-[#2C213D] p-3.5 text-sm font-extrabold text-[#9333EA] dark:text-[#D8B4FE]">
              Badge Unlocked: {completion.newly_unlocked_achievements.join(", ")}
            </div>
          )}
        </div>
      </div>

      <footer className="border-t-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-8 min-h-[120px] sm:min-h-[140px] py-4 flex items-center justify-between gap-4">
          <Button
            variant="outline"
            disabled={reviewLog.length === 0}
            onClick={() => onReviewOpenChange(true)}
            className="px-5"
          >
            REVIEW LESSON
          </Button>
          <Button variant="green" onClick={onContinue} className="w-[160px]">
            CONTINUE
          </Button>
        </div>
      </footer>

      <LessonReviewModal
        items={reviewLog}
        open={reviewOpen}
        onClose={() => onReviewOpenChange(false)}
        soundEnabled={soundEnabled}
      />
    </div>
  );
}
