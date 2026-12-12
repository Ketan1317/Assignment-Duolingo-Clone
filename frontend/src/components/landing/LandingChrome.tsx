"use client";

import { ChevronDown, ChevronLeft, ChevronRight, Languages } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Course = {
  code: string;
  name: string;
  available: boolean;
  flag: string;
};

const COURSES: Course[] = [
  {
    code: "ES",
    name: "Spanish",
    available: true,
    flag: "linear-gradient(#c82f40 25%, #ffcb4f 25% 75%, #c82f40 75%)",
  },
  {
    code: "FR",
    name: "French",
    available: false,
    flag: "linear-gradient(90deg, #2357a9 33%, white 33% 67%, #dc3e4e 67%)",
  },
  {
    code: "DE",
    name: "German",
    available: false,
    flag: "linear-gradient(#222 33%, #db3344 33% 67%, #ffca43 67%)",
  },
  {
    code: "IT",
    name: "Italian",
    available: false,
    flag: "linear-gradient(90deg, #329665 33%, white 33% 67%, #d63f4a 67%)",
  },
  {
    code: "NL",
    name: "Dutch",
    available: false,
    flag: "linear-gradient(#bd2b42 33%, white 33% 67%, #2453a3 67%)",
  },
  {
    code: "JA",
    name: "Japanese",
    available: false,
    flag: "radial-gradient(circle, #b51d3f 0 28%, white 30%)",
  },
  {
    code: "PL",
    name: "Polish",
    available: false,
    flag: "linear-gradient(white 50%, #d82d54 50%)",
  },
  {
    code: "UA",
    name: "Ukrainian",
    available: false,
    flag: "linear-gradient(#2872cb 50%, #ffcf42 50%)",
  },
];

export function LandingHeader({ primaryButtonClass }: { primaryButtonClass: string }) {
  const [showStartButton, setShowStartButton] = useState(false);

  useEffect(() => {
    const heroActions = document.getElementById("landing-hero-actions");
    if (!heroActions) return;

    const observer = new IntersectionObserver(
      ([entry]) => setShowStartButton(entry.boundingClientRect.bottom <= 76),
      { rootMargin: "-76px 0px 0px 0px" },
    );

    observer.observe(heroActions);
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))/0.95] backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-3 px-5 sm:gap-4 sm:px-8">
        <Link href="/" aria-label="Learn Spanish home" className="flex items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[rgb(var(--color-tree-frog))] text-white">
            <Languages aria-hidden="true" className="size-6" strokeWidth={2.8} />
          </span>
          <span className="font-display text-xl leading-none font-bold tracking-tight text-[rgb(var(--color-tree-frog))] sm:text-[25px]">
            Learn Spanish
          </span>
        </Link>

        <div className="relative h-11 min-w-[116px] sm:min-w-[220px]">
          {!showStartButton && (
            <details className="absolute right-0 top-0">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-end gap-1.5 rounded-md px-2 text-sm font-extrabold text-[rgb(var(--color-eel))]">
                <span className="sr-only sm:not-sr-only">Site language</span>
                English
                <ChevronDown aria-hidden="true" className="size-4" />
              </summary>
              <p className="absolute right-0 top-full mt-2 w-52 rounded-xl border-2 border-[rgb(var(--color-swan))] bg-white p-4 text-sm text-[rgb(var(--color-eel))] shadow-md">
                English is the site language for this demo.
              </p>
            </details>
          )}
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
      aria-label="Language courses"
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
          tabIndex={0}
          aria-label="Browse courses"
          className="flex min-w-0 flex-1 gap-3 overflow-x-auto py-1 [scrollbar-width:none] sm:gap-4"
        >
          {COURSES.map((course) => {
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className="h-6 w-9 shrink-0 rounded border border-[rgb(var(--color-swan))]"
                  style={{ background: course.flag }}
                />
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
                className={`flex h-[58px] min-w-[159px] shrink-0 items-center gap-3 rounded-2xl border-2 px-3 ${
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
