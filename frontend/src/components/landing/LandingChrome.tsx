"use client";

import { ChevronLeft, ChevronRight, Languages } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Course = {
  code: string;
  name: string;
  available: boolean;
  color: string;
};

const COURSES: Course[] = [
  {
    code: "ES",
    name: "Spanish",
    available: true,
    color: "bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]",
  },
  {
    code: "FR",
    name: "French",
    available: false,
    color: "bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-whale))]",
  },
  {
    code: "DE",
    name: "German",
    available: false,
    color: "bg-[rgb(var(--color-walking-fish))] text-[rgb(var(--color-cardinal))]",
  },
  {
    code: "IT",
    name: "Italian",
    available: false,
    color: "bg-[rgb(var(--color-bee))] text-[rgb(var(--color-black-text))]",
  },
  {
    code: "PT",
    name: "Portuguese",
    available: false,
    color: "bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]",
  },
  {
    code: "JA",
    name: "Japanese",
    available: false,
    color: "bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-whale))]",
  },
  {
    code: "KO",
    name: "Korean",
    available: false,
    color: "bg-[rgb(var(--color-walking-fish))] text-[rgb(var(--color-cardinal))]",
  },
  {
    code: "AR",
    name: "Arabic",
    available: false,
    color: "bg-[rgb(var(--color-bee))] text-[rgb(var(--color-black-text))]",
  },
];

export function LandingHeader({ primaryButtonClass }: { primaryButtonClass: string }) {
  const [showStartButton, setShowStartButton] = useState(false);

  useEffect(() => {
    const heroActions = document.getElementById("landing-hero-actions");
    if (!heroActions) return;

    const observer = new IntersectionObserver(
      ([entry]) => setShowStartButton(!entry.isIntersecting),
      { rootMargin: "-76px 0px 0px 0px" },
    );

    observer.observe(heroActions);
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))/0.95] backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-3 px-5 sm:gap-4 sm:px-8">
        <Link href="/" aria-label="Learn Spanish home" className="flex items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[rgb(var(--color-owl))] text-white shadow-[0_4px_0_rgb(var(--color-tree-frog))]">
            <Languages aria-hidden="true" className="size-6" strokeWidth={2.8} />
          </span>
          <span className="font-display text-xl leading-none font-bold tracking-tight text-[rgb(var(--color-tree-frog))] sm:text-[25px]">
            Learn Spanish
          </span>
        </Link>

        <div className="relative h-11 min-w-[116px] sm:min-w-[220px]">
          <span
            aria-hidden={showStartButton}
            className="absolute inset-0 flex items-center justify-end text-right text-[10px] font-black uppercase tracking-wider text-[rgb(var(--color-wolf))] transition-opacity duration-200 sm:text-xs"
            style={{ opacity: showStartButton ? 0 : 1 }}
          >
            <span className="hidden sm:inline">Site language · </span>
            English
          </span>
          <Link
            href="/learn"
            aria-hidden={!showStartButton}
            tabIndex={showStartButton ? 0 : -1}
            className={`${primaryButtonClass} absolute right-0 top-0 h-11 px-4 text-[10px] transition-[opacity,transform] duration-200 sm:px-5 sm:text-xs ${
              showStartButton ? "translate-y-0" : "pointer-events-none translate-y-1"
            }`}
            style={{ opacity: showStartButton ? 1 : 0 }}
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

export function CourseCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    setCanScrollLeft(track.scrollLeft > 1);
    setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateScrollButtons();
    track.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      track.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [updateScrollButtons]);

  const scrollCourses = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction * Math.max(180, track.clientWidth * 0.75),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-label="Available language courses"
      className="border-y-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-4 sm:gap-3 sm:px-8">
        <button
          type="button"
          aria-label="Scroll courses left"
          disabled={!canScrollLeft}
          onClick={() => scrollCourses(-1)}
          className="grid size-10 shrink-0 place-items-center rounded-full text-[rgb(var(--color-wolf))] transition hover:bg-[rgb(var(--color-polar))] disabled:cursor-default disabled:opacity-30"
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>

        <div
          ref={trackRef}
          className="flex min-w-0 flex-1 gap-3 overflow-x-auto scroll-smooth py-1 sm:gap-4"
        >
          {COURSES.map((course) => {
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className={`grid size-9 shrink-0 place-items-center rounded-xl text-xs font-black ${course.color}`}
                >
                  {course.code}
                </span>
                <span className="min-w-0">
                  <span className="block whitespace-nowrap text-sm font-black text-[rgb(var(--color-black-text))]">
                    {course.name}
                  </span>
                  <span
                    className={`block text-[10px] font-bold uppercase tracking-wide ${
                      course.available
                        ? "text-[rgb(var(--color-tree-frog))]"
                        : "text-[rgb(var(--color-wolf))]"
                    }`}
                  >
                    {course.available ? "Available now" : "Coming soon"}
                  </span>
                </span>
              </>
            );

            return (
              <div
                key={course.code}
                className={`flex h-[58px] min-w-[144px] shrink-0 items-center gap-3 rounded-2xl border-2 px-3 ${
                  course.available
                    ? "border-[rgb(var(--color-owl))] bg-[rgb(var(--color-snow))]"
                    : "border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))]"
                }`}
              >
                {course.available ? (
                  <Link
                    href="/learn"
                    aria-label={`${course.name} course, available now`}
                    className="flex w-full items-center gap-3"
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    role="group"
                    aria-label={`${course.name} course, coming soon`}
                    className="flex w-full items-center gap-3"
                  >
                    {content}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Scroll courses right"
          disabled={!canScrollRight}
          onClick={() => scrollCourses(1)}
          className="grid size-10 shrink-0 place-items-center rounded-full text-[rgb(var(--color-wolf))] transition hover:bg-[rgb(var(--color-polar))] disabled:cursor-default disabled:opacity-30"
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>
    </section>
  );
}
