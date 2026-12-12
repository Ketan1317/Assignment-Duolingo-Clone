"use client";

import { Check, ChevronDown, ChevronLeft, ChevronRight, Globe2 } from "lucide-react";
import Image from "next/image";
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
    code: "EN",
    name: "English",
    available: false,
    flag: "linear-gradient(#22599b,#22599b) left top / 43% 53% no-repeat, repeating-linear-gradient(#ed4857 0 8%, white 8% 16%)",
  },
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
    code: "PT",
    name: "Portuguese",
    available: false,
    flag: "radial-gradient(circle at 40% 50%, #f8d44e 0 18%, transparent 19%), linear-gradient(90deg,#288744 40%, #e63f42 40%)",
  },
  {
    code: "JA",
    name: "Japanese",
    available: false,
    flag: "radial-gradient(circle, #b51d3f 0 28%, white 30%)",
  },
  {
    code: "KO",
    name: "Korean",
    available: false,
    flag: "linear-gradient(160deg, #df4257 48%, #2258ae 50%) center / 42% 58% no-repeat, white",
  },
];

export function LandingHeader({ primaryButtonClass }: { primaryButtonClass: string }) {
  const [showStartButton, setShowStartButton] = useState(false);
  const [hideHeader, setHideHeader] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const languageMenuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function dismissLanguageMenu(event: PointerEvent) {
      const menu = languageMenuRef.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }

    document.addEventListener("pointerdown", dismissLanguageMenu);
    return () => document.removeEventListener("pointerdown", dismissLanguageMenu);
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const heroActions = document.getElementById("landing-hero-actions");
    const learnAnywhere = document.getElementById("anywhere");
    const englishTest = document.getElementById("english-test");
    if (!header || !heroActions || !learnAnywhere || !englishTest) return;

    const updateHeader = () => {
      const headerBottom = header.getBoundingClientRect().bottom;
      setShowStartButton(heroActions.getBoundingClientRect().bottom <= headerBottom);
      setHideHeader(
        learnAnywhere.getBoundingClientRect().top <= headerBottom &&
          englishTest.getBoundingClientRect().top > headerBottom,
      );
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", updateHeader);
    return () => {
      window.removeEventListener("scroll", updateHeader);
      window.removeEventListener("resize", updateHeader);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      inert={hideHeader}
      className={`sticky top-0 z-30 border-b motion-safe:transition-colors ${
        showStartButton
          ? "border-[rgb(var(--color-swan))] bg-white/95 backdrop-blur"
          : "border-transparent bg-transparent"
      } ${hideHeader ? "invisible" : ""}`}
    >
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-3 px-5 sm:gap-4 sm:px-8">
        <Link href="/" aria-label="Duolingo demo home" className="shrink-0">
          <Image
            src="/landing/splash-logo.svg"
            alt=""
            width={179}
            height={42}
            className="h-auto w-32 sm:w-44"
          />
        </Link>

        <div className="relative h-11 min-w-[116px] sm:min-w-[220px]">
          {!showStartButton && (
            <details
              ref={languageMenuRef}
              className="group absolute right-0 top-0"
              onKeyDown={(event) => {
                if (event.key === "Escape" && event.currentTarget.open) {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-transparent px-3 text-sm font-extrabold text-[rgb(var(--color-eel))] hover:bg-[rgb(var(--color-polar))] group-open:border-[rgb(var(--color-swan))] group-open:bg-[rgb(var(--color-polar))] [&::-webkit-details-marker]:hidden">
                <Globe2 aria-hidden="true" className="size-4 text-[rgb(var(--color-eel))]" />
                <span className="sr-only lg:not-sr-only">Site language</span>
                <span>English</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 motion-safe:transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-[rgb(var(--color-swan))] bg-white p-2.5 shadow-lg">
                <span className="block px-2.5 pb-2 pt-1 text-xs font-extrabold tracking-wide text-[rgb(var(--color-eel))] uppercase">
                  Site language
                </span>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[rgb(var(--color-sea-sponge))] px-2.5 py-2 text-sm font-extrabold text-[var(--landing-accent-text)]">
                  <span>
                    English <span className="sr-only">(current language)</span>
                  </span>
                  <Check aria-hidden="true" className="size-4" strokeWidth={3} />
                </div>
              </div>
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
      className="border-y border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]"
    >
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-4 sm:gap-3 sm:px-8">
        <button
          type="button"
          aria-label="Scroll courses left"
          disabled={!canScrollLeft}
          onClick={() => scrollCourses(-1)}
          className="grid size-10 shrink-0 place-items-center rounded-full text-[rgb(var(--color-eel))] transition hover:bg-[rgb(var(--color-polar))] disabled:cursor-default disabled:opacity-30"
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </button>

        <div
          id="landing-courses"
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
                  <span className="block whitespace-nowrap text-sm font-black tracking-wide text-[rgb(var(--color-eel))] uppercase">
                    {course.name}
                  </span>
                  <span
                    className={`block text-[10px] font-bold uppercase tracking-wide ${
                      course.available
                        ? "text-[rgb(var(--color-tree-frog))]"
                        : "text-[rgb(var(--color-eel))]"
                    }`}
                  >
                    {course.available ? "Available now" : "Coming soon"}
                  </span>
                </span>
              </>
            );

            return (
              <div key={course.code} className="flex min-w-[125px] shrink-0 items-center px-2">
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
          className="grid size-10 shrink-0 place-items-center rounded-full text-[rgb(var(--color-eel))] transition hover:bg-[rgb(var(--color-polar))] disabled:cursor-default disabled:opacity-30"
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </button>
      </div>
    </section>
  );
}
