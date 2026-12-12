"use client";

import { useEffect, useState } from "react";
import { Check, Moon, Plus, Sun } from "lucide-react";

import { GemIcon, HeartIcon, SpanishFlagIcon, StreakFlameIcon } from "@/components/icons/DuoIcons";
import { useUiStore } from "@/stores/uiStore";
import type { UserSummary } from "@/types/api";

function formatCountdown(isoTarget: string | null, nowMs: number): string | null {
  if (!isoTarget) return null;
  const targetMs = new Date(isoTarget.endsWith("Z") ? isoTarget : `${isoTarget}Z`).getTime();
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const m = Math.floor(diffSec / 60);
  const s = diffSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function TopStatsBar({ user }: { user?: UserSummary }) {
  const darkMode = useUiStore((s) => s.darkMode);
  const toggleDarkMode = useUiStore((s) => s.toggleDarkMode);
  const pushToast = useUiStore((s) => s.pushToast);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [courseMenuOpen, setCourseMenuOpen] = useState(false);

  const needsRegen = Boolean(user?.next_heart_at && user.hearts < user.max_hearts);

  useEffect(() => {
    if (!needsRegen) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [needsRegen]);

  const countdown = needsRegen ? formatCountdown(user?.next_heart_at ?? null, nowMs) : null;

  return (
    <div className="flex items-center justify-between gap-2 w-full">
      {/* Course Flag Switcher + Placeholder Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setCourseMenuOpen((o) => !o)}
          className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-[rgb(var(--color-polar))] transition-colors cursor-pointer"
          title="Active course: Spanish"
        >
          <SpanishFlagIcon className="w-8 h-6" />
          <span className="font-extrabold text-sm text-[rgb(var(--color-wolf))]">ES</span>
        </button>

        {courseMenuOpen && (
          <div className="absolute left-0 top-full mt-2 w-56 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-2 shadow-xl z-40">
            <p className="px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
              My Courses
            </p>
            <button
              type="button"
              onClick={() => setCourseMenuOpen(false)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-whale))] font-extrabold text-sm cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <SpanishFlagIcon className="w-6 h-4" />
                <span>Spanish</span>
              </span>
              <Check className="w-4 h-4" />
            </button>

            <div className="my-1.5 border-t border-[rgb(var(--color-swan))]" />
            <p className="px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[rgb(var(--color-wolf))]">
              More Languages
            </p>
            {["French", "Japanese", "German"].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setCourseMenuOpen(false);
                  pushToast(`${lang} course coming soon!`, "blue");
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[rgb(var(--color-polar))] text-sm font-bold text-[rgb(var(--color-wolf))] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang}</span>
                </span>
                <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-[rgb(var(--color-swan))]">
                  Soon
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl" title={`Longest streak: ${user?.longest_streak ?? 0} days`}>
        <StreakFlameIcon active={(user?.current_streak ?? 0) > 0} className="w-6 h-6" />
        <span className="font-extrabold text-[15px] text-[rgb(var(--color-fox))]">
          {user?.current_streak ?? 0}
        </span>
      </div>

      <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl" title="Gems (mocked currency)">
        <GemIcon className="w-6 h-6" />
        <span className="font-extrabold text-[15px] text-[rgb(var(--color-macaw))]">
          {user?.gems ?? 0}
        </span>
      </div>

      <div
        className="relative group flex items-center gap-1.5 px-2 py-1 rounded-xl cursor-default"
        title={countdown ? `Next heart in ${countdown}` : "Full hearts"}
      >
        <HeartIcon filled={(user?.hearts ?? 0) > 0} className="w-6 h-6" />
        <span className="font-extrabold text-[15px] text-[rgb(var(--color-cardinal))]">
          {user?.hearts ?? 5}
        </span>
        {countdown && (
          <span className="hidden group-hover:block absolute top-full right-0 mt-1 whitespace-nowrap rounded-xl bg-[rgb(var(--color-black-text))] text-[rgb(var(--color-snow))] text-xs font-bold px-2.5 py-1 shadow-md z-30">
            +1 heart in {countdown}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={toggleDarkMode}
        aria-label="Toggle dark mode"
        className="p-2 rounded-xl border-2 border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))] transition-colors cursor-pointer"
        title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </div>
  );
}
