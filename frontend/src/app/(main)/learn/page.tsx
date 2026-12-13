"use client";

import { ArrowDown, ArrowUp, NotebookText } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { UnitSection } from "@/components/path/UnitSection";
import { MascotLoader } from "@/components/ui/MascotLoader";
import { LoadError } from "@/components/ui/LoadError";
import { useMeQuery } from "@/features/gamification/hooks";
import { useLearningPathQuery } from "@/features/path/hooks";
import { getLevelTheme } from "@/features/path/level-theme";

const LEVEL_NAMES: Record<number, string> = {
  1: "First Steps",
  2: "Everyday Spanish",
  3: "Travel and Stories",
  4: "Spanish in Context",
  5: "Expressing Ideas",
};

export default function LearnPage() {
  const { data: path, isLoading, refetch } = useLearningPathQuery();
  const { data: me } = useMeQuery();

  const [openLessonId, setOpenLessonId] = useState<number | null>(null);
  const [activeUnitOrder, setActiveUnitOrder] = useState<number | null>(null);
  const [jumpDirection, setJumpDirection] = useState<"up" | "down" | null>(null);
  const scrolledRef = useRef(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<HTMLDivElement>(null);
  const levels = useMemo(() => {
    const chaptersByLevel = new Map<number, NonNullable<typeof path>["units"]>();
    for (const unit of path?.units ?? []) {
      const chapters = chaptersByLevel.get(unit.level);
      if (chapters) chapters.push(unit);
      else chaptersByLevel.set(unit.level, [unit]);
    }
    return [...chaptersByLevel];
  }, [path]);
  const activeLessonId = useMemo(
    () =>
      path?.units
        .filter((unit) => unit.level === path.current_level)
        .flatMap((unit) => unit.skills.flatMap((skill) => skill.lessons))
        .find((lesson) => lesson.status === "available")?.id,
    [path],
  );

  const syncScrollState = useCallback(() => {
    if (!path?.units.length) return;

    // 1. Determine which unit is currently active below the sticky header.
    const unitEls = pathRef.current?.querySelectorAll<HTMLElement>("[data-unit-order]");
    if (!unitEls?.length) return;
    const headerThreshold = headerRef.current?.getBoundingClientRect().bottom ?? 0;
    let currentOrder = path.units[0].order_index;

    // Chapter rows are in vertical order, so the last row above the header needs only log(n) reads.
    let low = 0;
    let high = unitEls.length - 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const el = unitEls[middle];
      if (el.getBoundingClientRect().top <= headerThreshold) {
        currentOrder = Number(el.dataset.unitOrder);
        low = middle + 1;
      } else {
        high = middle - 1;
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
    const topCutoff = headerThreshold;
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
    return <MascotLoader label="Loading your learning path…" />;
  }

  if (!path) return <LoadError label="your Spanish path" retry={() => void refetch()} />;
  if (!path.units.length) return <p role="status">No units are available yet.</p>;

  const activeUnit = path.units.find((u) => u.order_index === activeUnitOrder) ?? path.units[0];
  const activeTheme = getLevelTheme(activeUnit.level);

  return (
    <div className="relative">
      {/* Single Sticky Dynamic Unit Header that updates color, unit & guidebook as user scrolls */}
      <div
        ref={headerRef}
        className="sticky top-[56px] min-[1054px]:top-0 z-20 bg-[rgb(var(--color-snow))] pt-2 min-[1054px]:pt-6 pb-3 -mt-2 min-[1054px]:-mt-6"
      >
        <div
          className="mx-auto flex min-h-16 w-[calc(100%-0.5rem)] max-w-[540px] items-center justify-between gap-3 rounded-xl border-b-[3px] px-3.5 py-3 text-white transition-colors sm:min-h-[72px] sm:gap-4 sm:px-4"
          style={{
            backgroundColor: activeTheme.themeColor,
            borderBottomColor: activeTheme.shadowColor,
          }}
        >
          <div className="min-w-0">
            <p className="mb-0.5 text-[10px] font-black uppercase tracking-wide opacity-90 sm:text-xs">
              Level {activeUnit.level}, Chapter {activeUnit.chapter}
            </p>
            <h1 className="text-sm font-black leading-tight sm:text-lg">{activeUnit.subtitle}</h1>
          </div>

          <Link
            href={`/guidebook/${activeUnit.order_index}`}
            aria-label={`Level ${activeUnit.level}, Chapter ${activeUnit.chapter} guidebook`}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border-2 px-2.5 text-[10px] font-black uppercase tracking-wide hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:translate-y-0.5 motion-safe:transition-transform sm:min-h-11 sm:px-3.5 sm:text-xs"
            style={{
              borderColor: activeTheme.shadowColor,
              boxShadow: `0 3px 0 ${activeTheme.shadowColor}`,
            }}
          >
            <NotebookText
              aria-hidden="true"
              className="size-4 shrink-0 sm:size-5"
              strokeWidth={2.5}
            />
            <span>Guidebook</span>
          </Link>
        </div>
      </div>

      <div ref={pathRef} className="space-y-9 pt-4">
        {levels.map(([level, chapters]) => (
          <section key={level} aria-labelledby={`path-level-${level}`}>
            <h2
              id={`path-level-${level}`}
              className="mx-auto mb-5 flex max-w-[540px] items-center gap-3 text-center text-sm font-extrabold text-duo-muted before:h-0.5 before:min-w-5 before:flex-1 before:bg-duo-border after:h-0.5 after:min-w-5 after:flex-1 after:bg-duo-border sm:gap-4 sm:text-base"
            >
              <span>
                Level {level}
                {LEVEL_NAMES[level] ? ` · ${LEVEL_NAMES[level]}` : ""}
              </span>
            </h2>
            <div className="flex flex-col gap-3">
              {chapters.map((unit, index) => (
                <UnitSection
                  key={unit.id}
                  unit={unit}
                  showMascot={index === Math.floor(chapters.length / 2)}
                  activeLessonId={activeLessonId}
                  openLessonId={
                    unit.skills.some((skill) =>
                      skill.lessons.some((lesson) => lesson.id === openLessonId),
                    )
                      ? openLessonId
                      : null
                  }
                  setOpenLessonId={setOpenLessonId}
                  userHearts={me?.hearts ?? 5}
                />
              ))}
            </div>
          </section>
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
