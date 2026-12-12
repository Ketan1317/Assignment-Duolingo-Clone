"use client";

import React from "react";

import { CompanionCharacter, MascotWithConfetti } from "@/components/icons/DuoIcons";
import { LessonNode } from "@/components/path/LessonNode";
import type { UnitPath } from "@/features/path/types";

const ZIGZAG_OFFSETS = [0, -42, -66, -42, 0, 42, 66, 42];

export function UnitSection({
  unit,
  showDivider = false,
  openLessonId,
  setOpenLessonId,
  userHearts,
}: {
  unit: UnitPath;
  showDivider?: boolean;
  openLessonId: number | null;
  setOpenLessonId: (id: number | null) => void;
  userHearts: number;
}) {
  const flatNodes = unit.skills.flatMap((skill) =>
    skill.lessons.map((lesson) => ({
      lesson,
      skill,
    })),
  );

  return (
    <section data-unit-order={unit.order_index} className="mb-8 scroll-mt-32">
      {/* Clean horizontal divider with unit title replacing repeated heavy banners */}
      {showDivider && (
        <div className="flex items-center gap-4 my-7 px-2 max-w-[540px] mx-auto">
          <div className="h-[2px] flex-1 bg-[rgb(var(--color-swan))]" />
          <span className="text-[13px] font-extrabold text-[rgb(var(--color-hare))] tracking-wide text-center">
            {unit.subtitle}
          </span>
          <div className="h-[2px] flex-1 bg-[rgb(var(--color-swan))]" />
        </div>
      )}

      {/* Continuous Sinusoidal Zigzag Lesson Path */}
      <div className="relative flex flex-col items-center gap-[22px] py-2">
        {flatNodes.map(({ lesson, skill }, index) => {
          const offsetX = ZIGZAG_OFFSETS[index % ZIGZAG_OFFSETS.length];
          return (
            <React.Fragment key={lesson.id}>
              {index === 1 && unit.order_index === 1 && (
                <div className="hidden sm:flex flex-col items-center absolute right-4 min-[1280px]:right-6 top-28 pointer-events-none select-none">
                  <MascotWithConfetti size={108} className="relative z-10" />
                  <div className="w-16 h-3 -mt-2.5 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
                </div>
              )}
              {index === 1 && unit.order_index === 2 && (
                <div className="hidden sm:flex flex-col items-center absolute left-4 min-[1280px]:left-6 top-28 pointer-events-none select-none">
                  <CompanionCharacter variant="lily" size={98} className="relative z-10" />
                  <div className="w-16 h-3 -mt-2.5 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
                </div>
              )}
              {index === 1 && unit.order_index === 3 && (
                <div className="hidden sm:flex flex-col items-center absolute right-4 min-[1280px]:right-6 top-28 pointer-events-none select-none">
                  <CompanionCharacter variant="zari" size={94} className="relative z-10" />
                  <div className="w-16 h-3 -mt-2.5 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
                </div>
              )}

              <LessonNode
                lesson={lesson}
                skillTitle={skill.title}
                skillProgressPct={skill.progress_percent}
                totalInSkill={skill.total_lessons}
                themeColor={unit.theme_color}
                shadowColor={unit.shadow_color}
                offsetX={offsetX}
                isOpen={openLessonId === lesson.id}
                onToggle={() => setOpenLessonId(openLessonId === lesson.id ? null : lesson.id)}
                userHearts={userHearts}
              />
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
}
