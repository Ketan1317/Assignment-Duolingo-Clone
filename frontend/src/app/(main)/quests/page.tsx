"use client";

import { Award, CheckCircle2, ChevronDown, Clock, Flame } from "lucide-react";
import Link from "next/link";
import React, { useEffect } from "react";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import { LightningBoltIcon, TreasureChestIcon } from "@/components/icons/DuoIcons";
import { MonthlyChallengesCard } from "@/components/quests/MonthlyChallengesCard";
import { MascotLoader } from "@/components/ui/MascotLoader";
import { LoadError } from "@/components/ui/LoadError";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useMeQuery } from "@/features/gamification/hooks";
import { triggerCelebration } from "@/lib/confetti";

export default function QuestsPage() {
  const { data: me, isLoading, isError, refetch } = useMeQuery();

  useEffect(() => {
    if (me && me.daily_xp_earned >= me.daily_xp_goal) {
      const todayKey = new Date().toISOString().slice(0, 10);
      triggerCelebration("dailyGoalComplete", `quests-daily-${todayKey}`);
    }
  }, [me]);

  if (isError) return <LoadError label="your quests" retry={() => void refetch()} />;

  if (isLoading || !me) {
    return <MascotLoader label="Loading quests…" />;
  }

  const dailyPct = Math.min(100, Math.round((me.daily_xp_earned / me.daily_xp_goal) * 100));
  const bonusQuests = [
    {
      id: "lesson",
      title: "Complete 1 lesson today",
      progress: Math.min(me.daily_lessons_completed, 1),
      target: 1,
      color: "rgb(var(--color-owl))",
      icon: Flame,
    },
    {
      id: "accuracy",
      title: "Score 90%+ in a lesson",
      progress: me.daily_best_accuracy >= 90 ? 1 : 0,
      target: 1,
      color: "rgb(var(--color-macaw))",
      icon: Award,
    },
  ];

  return (
    <div className="space-y-7">
      <header className="flex min-h-36 items-center justify-between gap-4 rounded-2xl bg-[rgb(var(--color-beetle))] p-5 text-slate-950 sm:min-h-48 sm:p-7">
        <div className="min-w-0 max-w-xs">
          <h1 className="text-2xl leading-tight font-black">Welcome to Quests</h1>
          <p className="mt-2 text-sm leading-snug font-bold text-[#777777] sm:text-base">
            Complete daily goals to keep your Spanish practice on track.
          </p>
        </div>
        <ArtworkIcon name="quest-banner" className="h-auto w-20 shrink-0 sm:w-32" />
      </header>

      <section aria-labelledby="daily-quests-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2 id="daily-quests-heading" className="text-xl font-black">
            Daily Quests
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-[rgb(var(--color-fox))]">
            <Clock aria-hidden="true" className="size-4" />
            Refreshes daily
          </span>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 sm:gap-4 sm:p-5">
          <LightningBoltIcon className="size-10 shrink-0 sm:size-12" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3 className="font-black">Earn {me.daily_xp_goal} XP</h3>
              <Link
                href="/settings"
                className="text-xs font-black text-[rgb(var(--color-macaw))] hover:underline"
              >
                Adjust goal
              </Link>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <ProgressBar
                percent={dailyPct}
                barColor="rgb(var(--color-bee))"
                ariaLabel="Daily XP goal progress"
                heightClassName="h-3"
              />
              <span className="shrink-0 text-xs font-bold tabular-nums text-[rgb(var(--color-wolf))]">
                {me.daily_xp_earned}/{me.daily_xp_goal}
              </span>
              <TreasureChestIcon
                unlocked={me.daily_xp_earned >= me.daily_xp_goal}
                className="h-8 w-9 shrink-0"
              />
            </div>
          </div>
        </div>

        <details className="group rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-4 font-black [&::-webkit-details-marker]:hidden">
            More daily quests
            <ChevronDown
              aria-hidden="true"
              className="size-5 shrink-0 text-[rgb(var(--color-wolf))] group-open:rotate-180"
            />
          </summary>
          <ul className="divide-y divide-[rgb(var(--color-swan))] border-t border-[rgb(var(--color-swan))]">
            {bonusQuests.map((quest) => {
              const Icon = quest.icon;
              const complete = quest.progress >= quest.target;
              return (
                <li key={quest.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 p-4">
                  <Icon
                    aria-hidden="true"
                    className="size-5 shrink-0"
                    style={{ color: quest.color }}
                  />
                  <span className="flex-1 text-sm font-bold">{quest.title}</span>
                  {complete ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-[rgb(var(--color-tree-frog))]">
                      <CheckCircle2 aria-hidden="true" className="size-4" />
                      Complete
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[rgb(var(--color-wolf))]">
                      {quest.progress}/{quest.target}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </details>

        <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-4">
          <ArtworkIcon name="quest-coming-soon" className="size-10 shrink-0" />
          <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">
            Friends quests are coming soon.
          </p>
        </div>
      </section>

      <div className="min-[1054px]:hidden">
        <MonthlyChallengesCard />
      </div>
    </div>
  );
}
