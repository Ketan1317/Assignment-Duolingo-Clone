"use client";

import { LoadError } from "@/components/ui/LoadError";

import React, { useEffect, useRef, useState } from "react";

import { UnitSection } from "@/components/path/UnitSection";
import { useMeQuery } from "@/features/gamification/hooks";
import { useLearningPathQuery } from "@/features/path/hooks";

export default function LearnPage() {
  const { data: path, isLoading, isError, refetch } = useLearningPathQuery();
  const { data: me } = useMeQuery();

  const [openLessonId, setOpenLessonId] = useState<number | null>(null);
  const scrolledRef = useRef(false);

  useEffect(() => {
    if (!path || scrolledRef.current) return;
    const activeEl = document.querySelector('[data-active-node="true"]');
    if (activeEl) {
      const bounds = activeEl.getBoundingClientRect();
      if (bounds.top < 64 || bounds.bottom > window.innerHeight - 80) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        activeEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      }
      scrolledRef.current = true;
    }
  }, [path]);

  useEffect(() => {
    if (openLessonId === null) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-lesson-node-interactive="true"]')) {
        return;
      }
      setOpenLessonId(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenLessonId(null);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openLessonId]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 rounded-2xl bg-[rgb(var(--color-swan))]" />
        <div className="flex flex-col items-center gap-6 py-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-[70px] h-[65px] rounded-full bg-[rgb(var(--color-swan))]" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !path) return <LoadError label="your Spanish path" retry={() => void refetch()} />;
  if (!path.units.length) return <p role="status">No units are available yet.</p>;

  return (
    <div>
      {path.units.map((unit) => (
        <UnitSection
          key={unit.id}
          unit={unit}
          openLessonId={openLessonId}
          setOpenLessonId={setOpenLessonId}
          userHearts={me?.hearts ?? 5}
        />
      ))}
    </div>
  );
}
