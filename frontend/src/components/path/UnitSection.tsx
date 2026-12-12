"use client";

import { ArrowLeft, BookOpen, X } from "lucide-react";
import React, { useState } from "react";

import { CompanionCharacter, DuoMascot } from "@/components/icons/DuoIcons";
import { LessonNode } from "@/components/path/LessonNode";
import { Modal } from "@/components/ui/Modal";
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
  const [guidebookOpen, setGuidebookOpen] = useState(false);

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
        className="rounded-2xl px-6 py-[18px] text-white flex items-center justify-between gap-4 mb-7 border-b-4"
        style={{
          backgroundColor: unit.theme_color,
          borderBottomColor: unit.shadow_color,
        }}
      >
        <div>
          <p className="inline-flex items-center gap-1.5 text-[14px] font-black uppercase tracking-wider opacity-85 mb-1">
            <ArrowLeft className="w-4 h-4" strokeWidth={3} />
            <span>Section 1, Unit {unit.order_index}</span>
          </p>
          <h2 className="text-[20px] sm:text-[21px] font-black leading-tight">{unit.subtitle}</h2>
        </div>

        <button
          type="button"
          aria-label={`Unit ${unit.order_index} guidebook`}
          onClick={() => setGuidebookOpen(true)}
          className="shrink-0 flex items-center gap-2 px-4 h-12 rounded-2xl border-2 border-black/15 border-b-4 bg-black/10 hover:bg-black/15 font-black text-[13px] uppercase tracking-wider transition-transform active:translate-y-0.5 cursor-pointer"
        >
          <BookOpen className="w-5 h-5" />
          <span className="hidden sm:inline">Guidebook</span>
        </button>
      </div>

      {/* Continuous Sinusoidal Zigzag Lesson Path */}
      <div className="relative flex flex-col items-center gap-5 py-1">
        {flatNodes.map(({ lesson, skill }, index) => {
          const offsetX = ZIGZAG_OFFSETS[index % ZIGZAG_OFFSETS.length];
          return (
            <React.Fragment key={lesson.id}>
              {index === 1 && unit.order_index === 1 && (
                <div className="hidden sm:flex flex-col items-center absolute right-6 top-36 pointer-events-none select-none">
                  <DuoMascot mood="happy" size={106} className="relative z-10" />
                  <div className="w-20 h-4 -mt-3 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
                </div>
              )}
              {index === 1 && unit.order_index === 2 && (
                <div className="hidden sm:flex flex-col items-center absolute left-6 top-36 pointer-events-none select-none">
                  <CompanionCharacter variant="oscar" size={96} className="relative z-10" />
                  <div className="w-20 h-4 -mt-3 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
                </div>
              )}
              {index === 1 && unit.order_index === 3 && (
                <div className="hidden sm:flex flex-col items-center absolute right-6 top-36 pointer-events-none select-none">
                  <CompanionCharacter variant="zari" size={96} className="relative z-10" />
                  <div className="w-20 h-4 -mt-3 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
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

      <Modal
        open={guidebookOpen}
        onClose={() => setGuidebookOpen(false)}
        maxWidthClassName="max-w-lg"
        ariaLabel={`Unit ${unit.order_index} Guidebook`}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[rgb(var(--color-wolf))]">
              Unit {unit.order_index} Guidebook
            </p>
            <h3 className="text-xl font-black text-[rgb(var(--color-black-text))]">{unit.title}</h3>
          </div>
          <button
            type="button"
            aria-label="Close guidebook"
            onClick={() => setGuidebookOpen(false)}
            className="p-2 rounded-xl hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-3">
          {unit.skills.map((sk) => (
            <div
              key={sk.id}
              className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 bg-[rgb(var(--color-polar))]"
            >
              <h4 className="font-extrabold text-sm text-[rgb(var(--color-black-text))] mb-1">
                {sk.title}
              </h4>
              <p className="text-sm font-semibold text-[rgb(var(--color-eel))]">
                {sk.guidebook_tip ?? "Practice everyday phrases in context."}
              </p>
            </div>
          ))}
        </div>
      </Modal>
    </section>
  );
}
