"use client";

import { useRouter } from "next/navigation";
import { Check, Ellipsis, FastForward, NotebookText, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React from "react";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import { CrownIcon } from "@/components/icons/DuoIcons";
import { JumpMarker } from "@/components/path/JumpMarker";
import { useUiStore } from "@/stores/uiStore";
import type { LessonNode as LessonNodeType } from "@/features/path/types";

export function LessonNode({
  lesson,
  reviewLessons,
  levelJump,
  isActive,
  chapterIcon,
  skillTitle,
  skillProgressPct,
  totalInSkill,
  themeColor,
  shadowColor,
  offsetX,
  isOpen,
  onToggle,
  userHearts,
}: {
  lesson: LessonNodeType;
  reviewLessons: { lesson: LessonNodeType; legendaryAvailable: boolean }[];
  levelJump: { level: number; lesson: LessonNodeType; chapterCompleted: boolean } | null;
  isActive: boolean;
  chapterIcon: "path-star" | "path-listening" | "path-chest" | "book";
  skillTitle: string;
  skillProgressPct: number;
  totalInSkill: number;
  themeColor: string;
  shadowColor: string;
  offsetX: number;
  isOpen: boolean;
  onToggle: () => void;
  userHearts: number;
}) {
  const router = useRouter();
  const setOutOfHeartsOpen = useUiStore((s) => s.setOutOfHeartsOpen);

  const isCompleted = lesson.status === "completed";
  const legendaryEarned = lesson.order_index === 1 && lesson.crown_level >= 2;
  const legendaryAvailable = isCompleted && lesson.order_index === 1 && skillProgressPct === 100;
  const isAvailable = lesson.status === "available";
  const isLocked = lesson.status === "locked";
  const isCourseStart = levelJump?.level === 1;
  const openingLesson = isCourseStart && isAvailable ? lesson : levelJump?.lesson;

  const bg = legendaryEarned
    ? "#F3A916"
    : isCompleted
      ? "#FFC700"
      : isAvailable
        ? themeColor
        : "rgb(var(--color-swan))";
  const lip = isCompleted ? "#E59800" : isAvailable ? shadowColor : "rgb(var(--color-locked-lip))";
  const isChest = lesson.lesson_type === "chest";
  const artwork =
    legendaryEarned || lesson.lesson_type === "legendary"
      ? "path-trophy"
      : isCompleted
        ? null
        : isChest
          ? "path-chest"
          : chapterIcon;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const ringPct = isAvailable ? Math.max(20, skillProgressPct || 25) : 0;
  const strokeDashoffset = circumference - (ringPct / 100) * circumference;

  const lessonUrl = (lessonId: number, mode?: "legendary" | "jump") =>
    `/lesson/${lessonId}${mode ? `?mode=${mode}` : ""}`;

  const startLesson = (lessonId: number, mode?: "legendary" | "jump") => {
    if (userHearts <= 0) {
      setOutOfHeartsOpen(true);
      return;
    }
    router.push(lessonUrl(lessonId, mode));
  };

  const prefetchAvailableLesson = () => {
    if (isActive && isAvailable && userHearts > 0) router.prefetch(lessonUrl(lesson.id));
  };

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ transform: `translateX(${offsetX}px)`, zIndex: isOpen ? 40 : 1 }}
      data-active-node={isActive ? "true" : undefined}
    >
      {/* Floating START tooltip above active node with crisp SVG caret */}
      {!levelJump && isActive && !isLocked && !isOpen && (
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-full z-10 -mb-6 flex flex-col items-center"
        >
          <div
            className="px-3.5 py-1.5 rounded-xl bg-[rgb(var(--color-snow))] dark:bg-[rgb(var(--color-polar))] border-2 border-[rgb(var(--color-swan))] shadow-sm font-black text-[13px] uppercase tracking-wider"
            style={{ color: themeColor }}
          >
            START
          </div>
          <svg width="16" height="9" viewBox="0 0 16 9" className="-mt-[2px]">
            <path
              d="M1 0 L8 8 L15 0"
              className="fill-[rgb(var(--color-snow))] dark:fill-[rgb(var(--color-polar))]"
              stroke="rgb(var(--color-swan))"
              strokeWidth="2"
            />
            <path
              d="M2 0 L14 0"
              className="stroke-[rgb(var(--color-snow))] dark:stroke-[rgb(var(--color-polar))]"
              strokeWidth="2.5"
            />
          </svg>
        </motion.div>
      )}

      {/* Concentric SVG Progress Ring + 70x65 Tactile 3D Button */}
      <div className="relative flex items-center justify-center w-[98px] h-[98px]">
        {isAvailable && !levelJump && (
          <svg
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            viewBox="0 0 98 98"
          >
            <circle
              cx="49"
              cy="49"
              r={radius}
              fill="none"
              stroke="rgb(var(--color-swan))"
              strokeWidth="7"
            />
            <motion.circle
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              cx="49"
              cy="49"
              r={radius}
              fill="none"
              stroke={themeColor}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
            />
          </svg>
        )}

        {levelJump && openingLesson ? (
          <>
            <button
              type="button"
              aria-label={`Start Level ${levelJump.level}: ${openingLesson.title}${levelJump.chapterCompleted ? ", chapter completed" : ""}`}
              onClick={() => startLesson(openingLesson.id, isCourseStart ? undefined : "jump")}
              onPointerEnter={prefetchAvailableLesson}
              onFocus={prefetchAvailableLesson}
              className="relative grid h-[65px] w-[70px] cursor-pointer place-items-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-4 motion-safe:transition-transform motion-safe:active:translate-y-1"
              style={{ backgroundColor: themeColor, boxShadow: `0 7px 0 ${shadowColor}` }}
            >
              <JumpMarker color={themeColor} label={isCourseStart ? "Start" : undefined} />
              {isCourseStart ? (
                <Star aria-hidden="true" className="size-8 fill-current" strokeWidth={1.5} />
              ) : (
                <FastForward aria-hidden="true" className="size-8 fill-current" />
              )}
              {!isCourseStart && levelJump.chapterCompleted && (
                <span className="absolute -right-1 -top-1 rounded-full bg-white p-1 shadow">
                  <CrownIcon active className="size-3.5" />
                </span>
              )}
            </button>
            {!isCourseStart &&
              (lesson.id !== levelJump.lesson.id ||
                reviewLessons.length > 0 ||
                legendaryAvailable) && (
                <button
                  type="button"
                  data-lesson-node-interactive="true"
                  aria-label={`Level ${levelJump.level} chapter lessons`}
                  aria-expanded={isOpen}
                  onClick={onToggle}
                  className="absolute left-full grid size-9 place-items-center rounded-full border-2 border-duo-border bg-duo-surface text-duo-text"
                >
                  <Ellipsis aria-hidden="true" className="size-5" />
                </button>
              )}
          </>
        ) : (
          <motion.button
            type="button"
            data-lesson-node-interactive="true"
            whileHover={!isLocked ? { scale: 1.04 } : undefined}
            whileTap={{ y: 4 }}
            onClick={onToggle}
            onPointerEnter={prefetchAvailableLesson}
            onFocus={prefetchAvailableLesson}
            aria-expanded={isOpen}
            aria-label={`${lesson.title} (${lesson.status})`}
            className="relative w-[70px] h-[65px] rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#84D8FF] overflow-visible"
            style={{
              backgroundColor: bg,
              boxShadow: `0 7px 0 ${lip}`,
            }}
          >
            {/* Glossy crescent shine on active/completed nodes */}
            {!isLocked && (
              <span className="pointer-events-none absolute top-1.5 left-3.5 w-8 h-3 rounded-full bg-white/25 -rotate-12" />
            )}

            {artwork === "book" ? (
              <NotebookText
                aria-hidden="true"
                className={`relative size-8 ${isLocked ? "text-duo-muted opacity-70" : "text-white"}`}
                strokeWidth={2.5}
              />
            ) : artwork ? (
              <ArtworkIcon
                name={artwork}
                className={`relative ${artwork === "path-chest" ? "size-11" : "size-8"} ${
                  !isLocked && !isChest ? "brightness-0 invert" : ""
                }`}
              />
            ) : (
              <Check aria-hidden="true" className="relative size-8 text-white" strokeWidth={2.8} />
            )}

            {isCompleted && lesson.crown_level > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-1 shadow border border-[#E5E5E5]">
                <CrownIcon active className="w-3.5 h-3.5" />
              </span>
            )}
          </motion.button>
        )}
      </div>

      {/* Anchored Lesson Preview Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            data-lesson-node-interactive="true"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="absolute top-full mt-2 z-30 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl p-4 text-white shadow-xl"
            style={{
              marginLeft: -2 * offsetX,
              backgroundColor: isLocked ? "#52656D" : isCompleted ? "#E59800" : themeColor,
            }}
          >
            <div
              className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45"
              style={{
                marginLeft: offsetX,
                backgroundColor: isLocked ? "#52656D" : isCompleted ? "#E59800" : themeColor,
              }}
            />
            <p className="text-xs font-extrabold uppercase tracking-wider opacity-85 mb-0.5">
              {skillTitle}
            </p>
            <h4 className="font-black text-lg leading-snug mb-1">{lesson.title}</h4>
            <p className="text-xs font-bold opacity-90 mb-4">
              {isLocked
                ? "Complete all levels above to unlock!"
                : `Lesson ${lesson.order_index} of ${totalInSkill} • ${isCompleted ? "Review +10 XP" : `+${lesson.xp_reward} XP`}`}
            </p>
            <button
              type="button"
              onClick={() => startLesson(lesson.id)}
              disabled={isLocked}
              className={`w-full h-11 rounded-xl font-black text-sm uppercase tracking-wider transition-transform active:translate-y-1 ${
                isLocked
                  ? "bg-black/20 text-white/60 cursor-not-allowed"
                  : "bg-white shadow-[0_4px_0_rgba(0,0,0,0.18)] cursor-pointer hover:brightness-95"
              }`}
              style={!isLocked ? { color: isCompleted ? "#D97706" : themeColor } : undefined}
            >
              {isLocked
                ? "LOCKED"
                : isCompleted
                  ? "PRACTICE +10 XP"
                  : `START +${lesson.xp_reward} XP`}
            </button>
            {legendaryAvailable && (
              <button
                type="button"
                disabled={legendaryEarned || isLocked}
                className="mt-2 w-full rounded-xl bg-amber-300 py-2 font-black text-amber-950 disabled:opacity-80"
                onClick={() => startLesson(lesson.id, "legendary")}
              >
                {legendaryEarned ? "Legendary earned" : "Legendary challenge +40 XP"}
              </button>
            )}
            {reviewLessons.length > 0 && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-extrabold">
                  Review completed lessons
                </summary>
                <ul className="mt-2 space-y-2">
                  {reviewLessons.map(({ lesson: review, legendaryAvailable }) => (
                    <li key={review.id} className="flex flex-wrap items-center gap-x-3">
                      <button
                        type="button"
                        onClick={() => startLesson(review.id)}
                        className="text-left underline"
                      >
                        {review.title}
                      </button>
                      {legendaryAvailable && (
                        <button
                          type="button"
                          onClick={() => startLesson(review.id, "legendary")}
                          aria-label={`Legendary challenge for ${review.title}`}
                          className="font-bold underline"
                        >
                          Legendary
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
