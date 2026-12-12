"use client";

import { LoadError } from "@/components/ui/LoadError";

import { Award, CheckCircle2, Flame, Users, Zap } from "lucide-react";
import React from "react";

import { useMeQuery } from "@/features/gamification/hooks";

export default function QuestsPage() {
  const { data: me, isLoading, isError, refetch } = useMeQuery();

  if (isError) return <LoadError label="your quests" retry={() => void refetch()} />;

  if (isLoading || !me) {
    return <div className="h-64 rounded-2xl bg-[rgb(var(--color-swan))] animate-pulse" />;
  }

  const quests = [
    {
      id: "xp",
      title: `Earn ${me.daily_xp_goal} XP today`,
      progress: Math.min(me.daily_xp_earned, me.daily_xp_goal),
      target: me.daily_xp_goal,
      color: "#FFC700",
      icon: Zap,
    },
    {
      id: "lesson",
      title: "Complete 1 lesson today",
      progress: Math.min(me.daily_lessons_completed, 1),
      target: 1,
      color: "#58CC02",
      icon: Flame,
    },
    {
      id: "accuracy",
      title: "Score 90%+ in a lesson",
      progress: me.daily_best_accuracy >= 90 ? 1 : 0,
      target: 1,
      color: "#1CB0F6",
      icon: Award,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[rgb(var(--color-black-text))]">Daily Quests</h1>
        <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">
          Complete quests every day to keep your momentum going.
        </p>
      </div>

      <div className="space-y-4">
        {quests.map((q) => {
          const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
          const done = q.progress >= q.target;
          const Icon = q.icon;
          return (
            <div
              key={q.id}
              className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex items-center gap-4"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${q.color}22` }}
              >
                <Icon className="w-6 h-6" style={{ color: q.color }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-extrabold text-[16px] text-[rgb(var(--color-black-text))]">
                    {q.title}
                  </h3>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black uppercase text-[#58A700]">
                      <CheckCircle2 className="w-4 h-4" /> Complete
                    </span>
                  ) : (
                    <span className="text-sm font-extrabold text-[rgb(var(--color-wolf))]">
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

      {/* Social / Friends Quest Placeholder */}
      <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] text-[#9333EA] flex items-center justify-center shrink-0">
          <Users className="w-6 h-6" />
        </div>
        <div>
          <span className="inline-block px-2 py-0.5 rounded-md bg-[rgb(var(--color-swan))] text-[11px] font-black uppercase tracking-wider text-[rgb(var(--color-wolf))] mb-1">
            Coming Soon
          </span>
          <h3 className="font-extrabold text-[rgb(var(--color-black-text))]">Friends Quests</h3>
          <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
            Team up with friends on weekly XP challenges in a future update.
          </p>
        </div>
      </div>
    </div>
  );
}
