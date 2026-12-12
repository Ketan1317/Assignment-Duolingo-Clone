"use client";

import { Award, CheckCircle2, Clock, Flame, Lock, Users } from "lucide-react";
import React, { useEffect } from "react";

import { DuoMascot, LightningBoltIcon, TreasureChestIcon } from "@/components/icons/DuoIcons";
import { LoadError } from "@/components/ui/LoadError";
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
    return <div className="h-64 rounded-2xl bg-[rgb(var(--color-swan))] animate-pulse" />;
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
    <div className="space-y-6">
      {/* Purple Welcome Hero Banner matching official Duolingo Quests */}
      <div className="rounded-2xl bg-[#CE82FF] text-[#131F24] p-6 flex items-center justify-between gap-4 overflow-hidden">
        <div className="max-w-xs">
          <h1 className="text-2xl font-black mb-1.5">Welcome!</h1>
          <p className="text-sm font-bold leading-snug opacity-90">
            Complete quests to earn rewards! Quests refresh every day.
          </p>
        </div>
        <div className="relative flex items-end shrink-0">
          <TreasureChestIcon unlocked className="w-10 h-9 -mr-3 mb-7 relative z-20" />
          <DuoMascot mood="celebrate" size={96} />
        </div>
      </div>

      {/* Daily Quests Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-[rgb(var(--color-black-text))]">Daily Quests</h2>
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[rgb(var(--color-fox))]">
          <Clock className="w-4 h-4" />
          <span>Active Today</span>
        </span>
      </div>

      {/* Main Daily XP Quest Card matching docked-chest progress bar */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex items-center gap-4">
        <LightningBoltIcon className="w-11 h-11 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-[16px] text-[rgb(var(--color-black-text))] mb-2.5">
            Earn {me.daily_xp_goal} XP
          </p>
          <div className="flex items-center">
            <div className="relative h-5 flex-1 rounded-l-full bg-[rgb(var(--color-swan))] overflow-hidden">
              <div
                className="h-full rounded-l-full bg-[#FFC700] transition-all duration-500"
                style={{ width: `${dailyPct}%` }}
              />
              <span
                className={`absolute inset-0 flex items-center justify-center text-xs font-black ${
                  dailyPct >= 45 ? "text-[#3C3C3C]" : "text-[rgb(var(--color-wolf))]"
                }`}
              >
                {me.daily_xp_earned} / {me.daily_xp_goal}
              </span>
            </div>
            <TreasureChestIcon
              unlocked={me.daily_xp_earned >= me.daily_xp_goal}
              className="w-10 h-9 -ml-1.5 shrink-0 z-10"
            />
          </div>
        </div>
      </div>

      {/* Bonus Tracked Quests */}
      <div className="space-y-3">
        {bonusQuests.map((q) => {
          const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
          const done = q.progress >= q.target;
          const Icon = q.icon;
          return (
            <div
              key={q.id}
              className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex items-center gap-4"
            >
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: "rgb(var(--color-polar))" }}
              >
                <Icon className="w-6 h-6" style={{ color: q.color }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-extrabold text-[15px] text-[rgb(var(--color-black-text))]">
                    {q.title}
                  </h3>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black uppercase text-[rgb(var(--color-tree-frog))]">
                      <CheckCircle2 className="w-4 h-4" /> Complete
                    </span>
                  ) : (
                    <span className="text-xs font-extrabold text-[rgb(var(--color-wolf))]">
                      {q.progress} / {q.target}
                    </span>
                  )}
                </div>

                <div className="relative h-4 w-full rounded-full bg-[rgb(var(--color-swan))] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: q.color }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Locked Placeholder Rows matching Duolingo */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex items-center gap-4 opacity-70">
        <div className="w-11 h-11 rounded-xl bg-[rgb(var(--color-polar))] flex items-center justify-center shrink-0">
          <Lock className="w-5 h-5 text-[rgb(var(--color-hare))]" />
        </div>
        <p className="font-bold text-sm text-[rgb(var(--color-wolf))]">More quests unlock soon</p>
      </div>

      <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-5 flex items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-[#F3E8FF] text-[#9333EA] flex items-center justify-center shrink-0">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <span className="inline-block px-2 py-0.5 rounded-md bg-[rgb(var(--color-swan))] text-[10px] font-black uppercase tracking-wider text-[rgb(var(--color-wolf))] mb-1">
            Coming Soon
          </span>
          <h3 className="font-extrabold text-sm text-[rgb(var(--color-black-text))]">
            Friends Quests
          </h3>
        </div>
      </div>
    </div>
  );
}
