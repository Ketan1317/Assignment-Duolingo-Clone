"use client";

import { ArrowDown, ArrowLeft, ArrowUp, BookOpen } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";

import { UnitSection } from "@/components/path/UnitSection";
import { LoadError } from "@/components/ui/LoadError";
import { useMeQuery } from "@/features/gamification/hooks";
import { useLearningPathQuery } from "@/features/path/hooks";

export default function LearnPage() {
  const { data: path, isLoading, isError, refetch } = useLearningPathQuery();
  const { data: me } = useMeQuery();

  const [openLessonId, setOpenLessonId] = useState<number | null>(null);
  const [activeUnitOrder, setActiveUnitOrder] = useState<number | null>(null);
  const [jumpDirection, setJumpDirection] = useState<"up" | "down" | null>(null);
  const scrolledRef = useRef(false);

  const syncScrollState = useCallback(() => {
    if (!path?.units.length) return;

    // 1. Determine which unit is currently active below the sticky header.
    const unitEls = Array.from(document.querySelectorAll<HTMLElement>("[data-unit-order]"));
    const headerThreshold = window.innerWidth >= 1054 ? 140 : 195;
    let currentOrder = path.units[0].order_index;

    for (const el of unitEls) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= headerThreshold) {
        const parsed = Number(el.dataset.unitOrder);
        if (!Number.isNaN(parsed)) {
          currentOrder = parsed;
        }
      }
    }
    setActiveUnitOrder(currentOrder);

    // 2. Determine whether the active lesson node is offscreen (above or below).
    const activeEl = document.querySelector<HTMLElement>('[data-active-node="true"]');
    if (!activeEl) {
      setJumpDirection(null);
      return;
    }
    const bounds = activeEl.getBoundingClientRect();
    const topCutoff = window.innerWidth >= 1054 ? 120 : 175;
    const bottomCutoff =
      window.innerWidth >= 768 ? window.innerHeight - 24 : window.innerHeight - 84;

    if (bounds.bottom < topCutoff) {
      setJumpDirection("up");
    } else if (bounds.top > bottomCutoff) {
      setJumpDirection("down");
    } else {
      setJumpDirection(null);
    }
  }, [path]);

  // Auto-scroll to current active lesson on first load.
  useEffect(() => {
    if (!path || scrolledRef.current) return;
    const activeEl = document.querySelector('[data-active-node="true"]');
    if (activeEl) {
      const bounds = activeEl.getBoundingClientRect();
      if (bounds.top < 120 || bounds.bottom > window.innerHeight - 80) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        activeEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      }
      scrolledRef.current = true;
    }
    const id = requestAnimationFrame(syncScrollState);
    return () => cancelAnimationFrame(id);
  }, [path, syncScrollState]);

  // Listen to scroll and resize events to keep sticky unit header & jump button in sync.
  useEffect(() => {
    if (!path) return;
    let rafId = 0;

    const handleScrollOrResize = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncScrollState();
      });
    };

    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [path, syncScrollState]);

  // Dismiss lesson preview popover on outside click or Escape.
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

  const scrollToCurrentLesson = () => {
    const activeEl = document.querySelector('[data-active-node="true"]');
    if (!activeEl) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    activeEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 rounded-2xl bg-[rgb(var(--color-swan))]" />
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

  const activeUnit = path.units.find((u) => u.order_index === activeUnitOrder) ?? path.units[0];

  return (
    <div className="relative">
      {/* Single Sticky Dynamic Unit Header that updates color, unit & guidebook as user scrolls */}
      <div className="sticky top-[56px] min-[1054px]:top-0 z-20 bg-[rgb(var(--color-snow))] pt-2 min-[1054px]:pt-6 pb-3 -mt-2 min-[1054px]:-mt-6">
        <div
          className="w-full max-w-[564px] mx-auto rounded-2xl px-5 py-3.5 text-white flex items-center justify-between gap-4 border-b-4 transition-colors duration-300 ease-in-out shadow-sm"
          style={{
            backgroundColor: activeUnit.theme_color,
            borderBottomColor: activeUnit.shadow_color,
          }}
        >
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[12px] font-black uppercase tracking-wider opacity-90 mb-0.5">
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />
              <span>Section 1, Unit {activeUnit.order_index}</span>
            </p>
            <h1 className="text-[17px] sm:text-[18px] font-black leading-snug truncate">
              {activeUnit.subtitle}
            </h1>
          </div>

          <Link
            href={`/guidebook/${activeUnit.order_index}`}
            aria-label={`Unit ${activeUnit.order_index} guidebook`}
            className="shrink-0 flex items-center gap-2 px-3.5 h-10 rounded-xl border-2 border-black/15 border-b-4 bg-black/10 hover:bg-black/15 font-black text-[12px] uppercase tracking-wider transition-transform active:translate-y-0.5"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Guidebook</span>
          </Link>
        </div>
      </div>

      {/* Continuous Scrollable Path with Horizontal Unit Dividers */}
      <div className="pt-4">
        {path.units.map((unit, index) => (
          <UnitSection
            key={unit.id}
            unit={unit}
            showDivider={index > 0}
            openLessonId={openLessonId}
            setOpenLessonId={setOpenLessonId}
            userHearts={me?.hearts ?? 5}
          />
        ))}
      </div>

      {/* Floating Return-to-Current-Lesson Button */}
      <div className="sticky bottom-20 md:bottom-7 z-30 h-0 flex justify-end pointer-events-none pr-1">
        <AnimatePresence>
          {jumpDirection && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 8 }}
              transition={{ duration: 0.16 }}
              onClick={scrollToCurrentLesson}
              aria-label={
                jumpDirection === "up" ? "Jump up to current lesson" : "Jump down to current lesson"
              }
              title="Return to current lesson"
              className="pointer-events-auto -translate-y-12 w-12 h-12 rounded-2xl border-2 border-[rgb(var(--color-swan))] border-b-4 bg-[rgb(var(--color-snow))] hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-macaw))] shadow-md flex items-center justify-center cursor-pointer active:translate-y-[-46px] transition-colors"
            >
              {jumpDirection === "up" ? (
                <ArrowUp className="w-5 h-5" strokeWidth={3} />
              ) : (
                <ArrowDown className="w-5 h-5" strokeWidth={3} />
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
