"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";
import React from "react";

import { CompanionCharacter, MascotWithConfetti } from "@/components/icons/DuoIcons";
import { LessonNode } from "@/components/path/LessonNode";
import type { UnitPath } from "@/features/path/types";

const ZIGZAG_OFFSETS = [0, -45, -72, -45, 0, 45, 72, 45];

export function UnitSection({
  unit,
  openLessonId,
  setOpenLessonId,
  userHearts,
}: {
  unit: UnitPath;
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
    <section className="mb-10">
      {/* Unit Header Banner matching Duolingo's SECTION 1, UNIT X banner */}
      <div
        className="rounded-2xl px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-4 mb-7 border-b-4"
        style={{
          backgroundColor: unit.theme_color,
          borderBottomColor: unit.shadow_color,
        }}
      >
        <div>
          <p className="inline-flex items-center gap-1.5 text-[12px] min-[1280px]:text-[13px] font-black uppercase tracking-wider opacity-90 mb-0.5">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={3} />
            <span>Section 1, Unit {unit.order_index}</span>
          </p>
          <h2 className="text-[18px] sm:text-[19px] min-[1280px]:text-[20px] font-black leading-tight">
            {unit.subtitle}
          </h2>
        </div>

        <Link
          href={`/guidebook/${unit.order_index}`}
          aria-label={`Unit ${unit.order_index} guidebook`}
          className="shrink-0 flex items-center gap-2 px-3.5 sm:px-4 h-10 min-[1280px]:h-11 rounded-xl border-2 border-black/15 border-b-4 bg-black/10 hover:bg-black/15 font-black text-[12px] uppercase tracking-wider transition-transform active:translate-y-0.5"
        >
          <BookOpen className="w-4 h-4" />
          <span className="hidden sm:inline">Guidebook</span>
        </Link>
      </div>

      {/* Continuous Sinusoidal Zigzag Lesson Path */}
      <div className="relative flex flex-col items-center gap-5 py-1">
        {flatNodes.map(({ lesson, skill }, index) => {
          const offsetX = ZIGZAG_OFFSETS[index % ZIGZAG_OFFSETS.length];
          return (
            <React.Fragment key={lesson.id}>
              {index === 1 && unit.order_index === 1 && (
                <div className="hidden sm:flex flex-col items-center absolute right-6 min-[1280px]:right-10 top-32 pointer-events-none select-none">
                  <MascotWithConfetti size={118} className="relative z-10" />
                  <div className="w-20 h-3.5 -mt-3 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
                </div>
              )}
              {index === 1 && unit.order_index === 2 && (
                <div className="hidden sm:flex flex-col items-center absolute left-6 min-[1280px]:left-10 top-32 pointer-events-none select-none">
                  <CompanionCharacter variant="lily" size={106} className="relative z-10" />
                  <div className="w-20 h-3.5 -mt-3 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
                </div>
              )}
              {index === 1 && unit.order_index === 3 && (
                <div className="hidden sm:flex flex-col items-center absolute right-6 min-[1280px]:right-10 top-32 pointer-events-none select-none">
                  <CompanionCharacter variant="zari" size={98} className="relative z-10" />
                  <div className="w-20 h-3.5 -mt-3 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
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
