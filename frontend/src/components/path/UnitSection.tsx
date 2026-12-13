"use client";

import Image from "next/image";
import { memo } from "react";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import { LessonNode } from "@/components/path/LessonNode";
import { getLevelTheme } from "@/features/path/level-theme";
import type { UnitPath } from "@/features/path/types";

const ZIGZAG_OFFSETS = [0, -32, -56, -32, 0, 32, 56, 32];
const LEVEL_CHARACTERS = [
  null,
  "path-character-6",
  "path-character-5",
  "path-character-2",
  "path-character-4",
] as const;
const CHAPTER_ICONS = ["path-star", "path-listening", "path-chest", "book"] as const;
function PathCharacter({ level, offsetX }: { level: number; offsetX: number }) {
  const character = LEVEL_CHARACTERS[level - 1];
  const side = offsetX > 0 ? "left-2" : "right-2";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 w-[min(8rem,38.4%)] -translate-y-1/2 select-none sm:w-[min(16rem,44.8%)] ${side}`}
      style={{ maxWidth: `calc(50% + ${Math.abs(offsetX)}px - 3rem)` }}
    >
      {character ? (
        <ArtworkIcon name={character} className="aspect-square h-auto w-full" />
      ) : (
        <Image
          src="/mascot.png"
          alt=""
          width={4656}
          height={3697}
          sizes="(max-width: 639px) 128px, 256px"
          className="h-auto w-full"
        />
      )}
    </div>
  );
}

export const UnitSection = memo(function UnitSection({
  unit,
  showMascot,
  activeLessonId,
  openLessonId,
  setOpenLessonId,
  userHearts,
}: {
  unit: UnitPath;
  showMascot: boolean;
  activeLessonId?: number;
  openLessonId: number | null;
  setOpenLessonId: React.Dispatch<React.SetStateAction<number | null>>;
  userHearts: number;
}) {
  const flatNodes = unit.skills.flatMap((skill) =>
    skill.lessons.map((lesson) => ({
      lesson,
      skill,
    })),
  );
  const activeNode = flatNodes.find(({ lesson }) => lesson.status === "available");
  const completedNode = flatNodes.find(({ lesson }) => lesson.status === "completed");
  const firstNode = flatNodes[0];
  const chapterNode = activeNode ?? completedNode ?? firstNode;
  if (!chapterNode) return null;

  const { lesson, skill } = chapterNode;
  // The first course tile only owns Start while it represents the current lesson.
  const showCourseStart = unit.level === 1 && lesson.id === activeLessonId;
  const levelJump =
    unit.chapter === 1 && firstNode && (unit.level > 1 || showCourseStart)
      ? {
          level: unit.level,
          lesson: firstNode.lesson,
          chapterCompleted: unit.completed_lessons === unit.total_lessons,
        }
      : null;
  const { themeColor, shadowColor } = getLevelTheme(unit.level);
  const offsetX = ZIGZAG_OFFSETS[(unit.order_index - 1) % ZIGZAG_OFFSETS.length];
  const reviewLessons = flatNodes
    .filter((node) => node.lesson.status === "completed" && node.lesson.id !== lesson.id)
    .map((node) => ({
      lesson: node.lesson,
      legendaryAvailable:
        node.lesson.order_index === 1 &&
        node.skill.progress_percent === 100 &&
        node.lesson.crown_level < 2,
    }));

  return (
    <div
      data-unit-order={unit.order_index}
      className="relative flex flex-col items-center gap-3 scroll-mt-32"
    >
      {showMascot && <PathCharacter level={unit.level} offsetX={offsetX} />}
      <div className="relative flex w-full justify-center">
        <LessonNode
          lesson={lesson}
          reviewLessons={reviewLessons}
          levelJump={levelJump}
          isActive={lesson.id === activeLessonId}
          chapterIcon={CHAPTER_ICONS[(unit.order_index - 1) % CHAPTER_ICONS.length]}
          skillTitle={skill.title}
          skillProgressPct={skill.progress_percent}
          totalInSkill={skill.total_lessons}
          themeColor={themeColor}
          shadowColor={shadowColor}
          offsetX={offsetX}
          isOpen={openLessonId === lesson.id}
          onToggle={() => setOpenLessonId((openId) => (openId === lesson.id ? null : lesson.id))}
          userHearts={userHearts}
        />
      </div>
    </div>
  );
});
