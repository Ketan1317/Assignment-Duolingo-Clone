"use client";

import { BookOpen, X } from "lucide-react";
import React, { useState } from "react";

import { DuoMascot } from "@/components/icons/DuoIcons";
import { LessonNode } from "@/components/path/LessonNode";
import type { UnitPath } from "@/types/api";

const ZIGZAG_OFFSETS = [0, -44, -68, -44, 0, 44, 68, 44];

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
    }))
  );

  return (
    <section className="mb-10">
      {/* Unit Header Banner */}
      <div
        className="rounded-2xl p-5 text-white flex items-center justify-between gap-4 mb-6 shadow-sm"
        style={{
          backgroundColor: unit.theme_color,
          boxShadow: `0 4px 0 ${unit.shadow_color}`,
        }}
      >
        <div>
          <p className="text-xs font-black uppercase tracking-widest opacity-85 mb-0.5">
            Section 1 • Unit {unit.order_index} ({unit.completed_lessons}/{unit.total_lessons})
          </p>
          <h2 className="text-xl font-black leading-tight">{unit.title}</h2>
          <p className="text-sm font-bold opacity-90 mt-0.5">{unit.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setGuidebookOpen(true)}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-black/15 border-b-4 bg-black/10 hover:bg-black/15 font-black text-xs uppercase tracking-wider transition-transform active:translate-y-0.5 cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          <span className="hidden sm:inline">Guidebook</span>
        </button>
      </div>

      {/* Sinusoidal Zigzag Lesson Path grouped by Skill dividers */}
      <div className="relative flex flex-col items-center py-2">
        {flatNodes.map(({ lesson, skill }, index) => {
          const offsetX = ZIGZAG_OFFSETS[index % ZIGZAG_OFFSETS.length];
          const isNewSkill = index === 0 || flatNodes[index - 1].skill.id !== skill.id;
          return (
            <React.Fragment key={lesson.id}>
              {isNewSkill && index > 0 && (
                <div className="w-full flex items-center gap-4 my-5 px-2">
                  <div className="h-[2px] flex-1 bg-[rgb(var(--color-swan))]" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[rgb(var(--color-wolf))]">
                    {skill.title}
                  </span>
                  <div className="h-[2px] flex-1 bg-[rgb(var(--color-swan))]" />
                </div>
              )}
              {index === 1 && unit.order_index === 1 && (
                <div className="hidden sm:block absolute right-10 top-24 pointer-events-none select-none">
                  <DuoMascot mood="happy" size={88} />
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

      {/* Guidebook Modal */}
      {guidebookOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setGuidebookOpen(false)}>
          <div
            className="w-full max-w-lg rounded-3xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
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
                onClick={() => setGuidebookOpen(false)}
                className="p-2 rounded-xl hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {unit.skills.map((sk) => (
                <div key={sk.id} className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 bg-[rgb(var(--color-polar))]">
                  <h4 className="font-extrabold text-sm text-[rgb(var(--color-black-text))] mb-1">{sk.title}</h4>
                  <p className="text-sm font-semibold text-[rgb(var(--color-eel))]">
                    {sk.guidebook_tip ?? "Practice everyday phrases in context."}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
