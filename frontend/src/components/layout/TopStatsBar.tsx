"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Moon, Plus, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import {
  DuoMascot,
  GemChestIcon,
  GemIcon,
  LightningBoltIcon,
  HeartIcon,
  RainbowHeartIcon,
  SpanishFlagIcon,
  StreakFlameIcon,
} from "@/components/icons/DuoIcons";
import { useProfileQuery } from "@/features/profile/hooks";
import { useRefillHeartsMutation } from "@/features/gamification/hooks";
import { useUiStore } from "@/stores/uiStore";
import type { UserSummary } from "@/features/gamification/types";

type PopoverKey = "course" | "streak" | "gems" | "hearts" | null;

function formatCountdown(isoTarget: string | null, nowMs: number): string | null {
  if (!isoTarget) return null;
  const targetMs = new Date(isoTarget.endsWith("Z") ? isoTarget : `${isoTarget}Z`).getTime();
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const m = Math.floor(diffSec / 60);
  const s = diffSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function TopStatsBar({
  user,
  showThemeToggle = false,
}: {
  user?: UserSummary;
  showThemeToggle?: boolean;
}) {
  const router = useRouter();
  const darkMode = useUiStore((s) => s.darkMode);
  const toggleDarkMode = useUiStore((s) => s.toggleDarkMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: profile } = useProfileQuery();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [activePopover, setActivePopover] = useState<PopoverKey>(null);
  const [addCoursesExpanded, setAddCoursesExpanded] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const needsRegen = Boolean(user?.next_heart_at && user.hearts < user.max_hearts);

  useEffect(() => {
    if (!needsRegen) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [needsRegen]);

  const countdown = needsRegen ? formatCountdown(user?.next_heart_at ?? null, nowMs) : null;

  const openPopover = (key: PopoverKey) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActivePopover(key);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActivePopover(null);
      setAddCoursesExpanded(false);
    }, 140);
  };

  const refillMutation = useRefillHeartsMutation(() => {
    pushToast("Hearts refilled to 5!", "green");
    setActivePopover(null);
  });

  const hearts = user?.hearts ?? 5;
  const maxHearts = user?.max_hearts ?? 5;
  const streak = user?.current_streak ?? 0;

  // Build 7-day S..S dots from profile.weekly_history (or fallback to active streak count)
  const weekLabels = ["S", "M", "T", "W", "T", "F", "S"];
  const historyPoints = profile?.weekly_history ?? [];
  const activeWeekdaySet = new Set(
    historyPoints
      .filter((d) => d.lessons_completed > 0 || d.xp_earned > 0)
      .map((d) => new Date(`${d.activity_date}T00:00:00`).getDay()),
  );
  const todayDayIdx = new Date().getDay();

  return (
    <div className="flex items-center justify-between gap-0 sm:gap-2 w-full relative flex-nowrap whitespace-nowrap px-1">
      {/* 1. Course Flag Trigger + Hover Popover */}
      <div
        className="relative"
        onMouseEnter={() => openPopover("course")}
        onMouseLeave={scheduleClose}
      >
        <button
          type="button"
          onClick={() => setActivePopover((p) => (p === "course" ? null : "course"))}
          className={`flex items-center gap-2 px-1.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activePopover === "course"
              ? "bg-[rgb(var(--color-polar))]"
              : "hover:bg-[rgb(var(--color-polar))]"
          }`}
          aria-label="My Courses"
        >
          <SpanishFlagIcon className="w-9 h-[26px]" />
        </button>

        <AnimatePresence>
          {activePopover === "course" && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              onMouseEnter={() => openPopover("course")}
              onMouseLeave={scheduleClose}
              className="absolute left-0 top-full mt-3 w-[280px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] shadow-2xl z-50 overflow-visible"
            >
              <div className="absolute -top-2 left-5 w-3.5 h-3.5 rotate-45 bg-[rgb(var(--color-snow))] border-l-2 border-t-2 border-[rgb(var(--color-swan))]" />
              <div className="px-4 py-3 border-b-2 border-[rgb(var(--color-swan))]">
                <p className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-hare))]">
                  My Courses
                </p>
              </div>
              <div className="px-4 py-3.5 border-b-2 border-[rgb(var(--color-swan))] flex items-center gap-3 bg-[rgb(var(--color-polar))]/40">
                <SpanishFlagIcon className="w-9 h-6 shrink-0" />
                <span className="font-extrabold text-[15px] text-[rgb(var(--color-macaw))]">
                  Spanish
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAddCoursesExpanded((v) => !v)}
                className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-[rgb(var(--color-polar))] rounded-b-2xl transition-colors cursor-pointer text-left"
              >
                <span className="w-9 h-6 rounded-md border-2 border-[rgb(var(--color-swan))] flex items-center justify-center text-[rgb(var(--color-wolf))]">
                  <Plus className="w-4 h-4" strokeWidth={3} />
                </span>
                <span className="font-extrabold text-[15px] text-[rgb(var(--color-black-text))]">
                  Add a new course
                </span>
              </button>

              {addCoursesExpanded && (
                <div className="px-4 pb-3 pt-1 border-t border-[rgb(var(--color-swan))] flex flex-wrap gap-1.5">
                  {["French", "Japanese", "German"].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        pushToast(`${lang} course coming soon!`, "blue");
                        setActivePopover(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[rgb(var(--color-polar))] border border-[rgb(var(--color-swan))] text-xs font-bold text-[rgb(var(--color-wolf))] hover:text-[rgb(var(--color-black-text))] cursor-pointer"
                    >
                      {lang} (Soon)
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Streak Flame Trigger + Hover Popover */}
      <div
        className="relative"
        onMouseEnter={() => openPopover("streak")}
        onMouseLeave={scheduleClose}
      >
        <button
          type="button"
          onClick={() => setActivePopover((p) => (p === "streak" ? null : "streak"))}
          className={`flex items-center gap-1 px-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activePopover === "streak"
              ? "bg-[rgb(var(--color-polar))]"
              : "hover:bg-[rgb(var(--color-polar))]"
          }`}
          aria-label="Streak details"
        >
          <motion.div
            animate={streak > 0 ? { scale: [1, 1.07, 1] } : {}}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <StreakFlameIcon active={streak > 0} className="w-6 h-6" />
          </motion.div>
          <span
            className={`font-extrabold text-[15px] ${
              streak > 0 ? "text-[rgb(var(--color-fox))]" : "text-[rgb(var(--color-hare))]"
            }`}
          >
            {streak}
          </span>
        </button>

        <AnimatePresence>
          {activePopover === "streak" && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              onMouseEnter={() => openPopover("streak")}
              onMouseLeave={scheduleClose}
              className="absolute -left-24 sm:-left-16 top-full mt-3 w-[336px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 shadow-2xl z-50 space-y-4"
            >
              <div className="hidden sm:block absolute -top-2 left-[84px] w-3.5 h-3.5 rotate-45 bg-[rgb(var(--color-snow))] border-l-2 border-t-2 border-[rgb(var(--color-swan))]" />

              {/* Streak Heading + Large Flame */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-black text-[rgb(var(--color-black-text))]">
                    {streak} day streak
                  </h3>
                  <p className="text-xs font-semibold text-[rgb(var(--color-wolf))] mt-1 leading-snug">
                    {streak > 0
                      ? "Do a lesson today to keep your streak alive!"
                      : "Do a lesson today to start a new streak!"}
                  </p>
                </div>
                <StreakFlameIcon active={streak > 0} className="w-12 h-14 shrink-0" />
              </div>

              {/* 7-day S M T W T F S tracker */}
              <div className="rounded-xl bg-[rgb(var(--color-polar))] border border-[rgb(var(--color-swan))] px-3 py-2.5 grid grid-cols-7 gap-1.5 text-center">
                {weekLabels.map((lbl, idx) => {
                  const activeDay = activeWeekdaySet.has(idx);
                  const isToday = idx === todayDayIdx;
                  return (
                    <div key={`${lbl}-${idx}`} className="flex flex-col items-center gap-1.5">
                      <span
                        className={`text-[11px] font-black ${
                          isToday ? "text-[rgb(var(--color-fox))]" : "text-[rgb(var(--color-hare))]"
                        }`}
                      >
                        {lbl}
                      </span>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                          activeDay
                            ? "bg-[rgb(var(--color-fox))] text-white"
                            : "bg-[rgb(var(--color-swan))]"
                        }`}
                      >
                        {activeDay ? "✓" : ""}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Friend Streaks Card */}
              <div className="rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#FF9600] p-3.5 flex items-center justify-between gap-3 text-white overflow-hidden">
                <DuoMascot mood="happy" size={56} className="shrink-0 -mb-2" />
                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm">Friend Streaks</p>
                  <p className="text-xs font-bold opacity-90 mb-2">Social streaks coming soon</p>
                  <Link
                    href="/quests"
                    onClick={() => setActivePopover(null)}
                    className="inline-flex items-center justify-center w-full h-8 rounded-xl bg-white text-[#FF8400] font-black text-xs uppercase tracking-wider border-b-2 border-black/15 hover:brightness-95"
                  >
                    View Quests
                  </Link>
                </div>
              </div>

              {/* Streak Society Card */}
              <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[rgb(var(--color-polar))] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-[rgb(var(--color-hare))]" />
                </div>
                <p className="text-xs font-semibold text-[rgb(var(--color-wolf))] leading-snug">
                  <strong className="block text-sm font-black text-[rgb(var(--color-black-text))] mb-0.5">
                    Streak Society
                  </strong>
                  {(user?.longest_streak ?? 0) >= 7
                    ? `Unlocked! Longest streak: ${user?.longest_streak} days.`
                    : "Reach a 7 day streak to join the Streak Society and earn exclusive rewards."}
                </p>
              </div>

              <Link
                href="/profile"
                onClick={() => setActivePopover(null)}
                className="duo-btn-3d w-full h-11 bg-[rgb(var(--color-macaw))] text-white border-b-4 border-[rgb(var(--color-whale))] text-xs"
              >
                VIEW MORE
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        className="flex items-center gap-1 px-1 py-1.5 text-[14px] font-extrabold text-[rgb(var(--color-bee))] tabular-nums"
        title={`Total XP: ${user?.total_xp ?? 0}`}
      >
        <LightningBoltIcon className="h-5 w-5 shrink-0" />
        <span>{user?.total_xp ?? 0}</span>
      </div>

      {/* 3. Gems Trigger + Hover Popover */}
      <div
        className="relative"
        onMouseEnter={() => openPopover("gems")}
        onMouseLeave={scheduleClose}
      >
        <button
          type="button"
          onClick={() => setActivePopover((p) => (p === "gems" ? null : "gems"))}
          className={`flex items-center gap-1 px-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activePopover === "gems"
              ? "bg-[rgb(var(--color-polar))]"
              : "hover:bg-[rgb(var(--color-polar))]"
          }`}
          aria-label="Gems"
        >
          <GemIcon className="w-6 h-6" />
          <span className="font-extrabold text-[15px] text-[rgb(var(--color-macaw))]">
            {user?.gems ?? 0}
          </span>
        </button>

        <AnimatePresence>
          {activePopover === "gems" && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              onMouseEnter={() => openPopover("gems")}
              onMouseLeave={scheduleClose}
              className="absolute -right-14 sm:-right-12 top-full mt-3 w-[300px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 shadow-2xl z-50 flex items-center gap-4"
            >
              <div className="hidden sm:block absolute -top-2 right-[72px] w-3.5 h-3.5 rotate-45 bg-[rgb(var(--color-snow))] border-l-2 border-t-2 border-[rgb(var(--color-swan))]" />
              <GemChestIcon className="w-16 h-16 shrink-0" />
              <div>
                <h3 className="text-xl font-black text-[rgb(var(--color-black-text))]">Gems</h3>
                <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mt-0.5 mb-2">
                  You have {user?.gems ?? 0} gems
                </p>
                <Link
                  href="/shop"
                  onClick={() => setActivePopover(null)}
                  className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
                >
                  GO TO SHOP
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Hearts Trigger + Hover Popover */}
      <div
        className="relative"
        onMouseEnter={() => openPopover("hearts")}
        onMouseLeave={scheduleClose}
      >
        <button
          type="button"
          onClick={() => setActivePopover((p) => (p === "hearts" ? null : "hearts"))}
          className={`flex items-center gap-1 px-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            activePopover === "hearts"
              ? "bg-[rgb(var(--color-polar))]"
              : "hover:bg-[rgb(var(--color-polar))]"
          }`}
          aria-label="Hearts"
        >
          <HeartIcon filled={hearts > 0} className="w-6 h-6" />
          <span className="font-extrabold text-[15px] text-[rgb(var(--color-cardinal))]">
            {hearts}
          </span>
        </button>

        <AnimatePresence>
          {activePopover === "hearts" && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              onMouseEnter={() => openPopover("hearts")}
              onMouseLeave={scheduleClose}
              className="absolute right-0 top-full mt-3 w-[330px] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 shadow-2xl z-50 text-center"
            >
              <div className="absolute -top-2 right-6 w-3.5 h-3.5 rotate-45 bg-[rgb(var(--color-snow))] border-l-2 border-t-2 border-[rgb(var(--color-swan))]" />

              <h3 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-3">
                Hearts
              </h3>

              <div className="flex justify-center gap-2.5 mb-3">
                {Array.from({ length: maxHearts }).map((_, idx) => (
                  <HeartIcon key={idx} filled={idx < hearts} className="w-7 h-7" />
                ))}
              </div>

              <p className="font-black text-base text-[rgb(var(--color-black-text))]">
                {hearts >= maxHearts
                  ? "You have full hearts"
                  : `You have ${hearts} of ${maxHearts} hearts`}
              </p>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mt-0.5 mb-4">
                {countdown ? `Next heart in ${countdown}` : "Keep on learning"}
              </p>

              <div className="space-y-2.5">
                <Link
                  href="/shop"
                  onClick={() => setActivePopover(null)}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <RainbowHeartIcon className="w-7 h-7 shrink-0" />
                    <span className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-black-text))]">
                      Unlimited Hearts
                    </span>
                  </span>
                  <span className="text-xs font-black uppercase tracking-wider text-[#E84393]">
                    Free Trial
                  </span>
                </Link>

                <button
                  type="button"
                  disabled={
                    hearts >= maxHearts || refillMutation.isPending || (user?.gems ?? 0) < 50
                  }
                  onClick={() => refillMutation.mutate("gems")}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))] disabled:opacity-55 flex items-center justify-between transition-colors cursor-pointer disabled:cursor-default"
                >
                  <span className="flex items-center gap-3">
                    <ArtworkIcon name="hearts-refill" className="size-7 shrink-0" />
                    <span className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-black-text))]">
                      Refill Hearts
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-black text-[rgb(var(--color-macaw))]">
                    <GemIcon className="w-4 h-4" />
                    <span>50</span>
                  </span>
                </button>

                {hearts < maxHearts && (
                  <button
                    type="button"
                    onClick={() => {
                      setActivePopover(null);
                      router.push("/lesson/practice");
                    }}
                    className="duo-btn-3d w-full h-11 bg-[rgb(var(--color-macaw))] text-white border-b-4 border-[rgb(var(--color-whale))] text-xs"
                  >
                    Practice to earn a heart
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showThemeToggle && (
        <button
          type="button"
          onClick={toggleDarkMode}
          aria-label="Toggle dark mode"
          className="p-2 rounded-xl border-2 border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))] transition-colors cursor-pointer"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
}
