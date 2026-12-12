"use client";

import { LoadError } from "@/components/ui/LoadError";

import { Award, BookCheck, Shield, Zap } from "lucide-react";
import React from "react";

import { SpanishFlagIcon, StreakFlameIcon } from "@/components/icons/DuoIcons";
import { useProfileQuery } from "@/features/profile/hooks";

export default function ProfilePage() {
  const { data, isLoading, isError, refetch } = useProfileQuery();

  if (isError) return <LoadError label="your profile" retry={() => void refetch()} />;

  if (isLoading || !data) {
    return <div className="h-80 rounded-2xl bg-[rgb(var(--color-swan))] animate-pulse" />;
  }

  const { user, lessons_completed, total_lessons, weekly_history, achievements } = data;
  const maxXp = Math.max(50, ...weekly_history.map((d) => d.xp_earned));

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-white font-black text-2xl shrink-0"
            style={{ backgroundColor: user.avatar_color }}
          >
            {user.display_name
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div>
            <h1 className="text-2xl font-black text-[rgb(var(--color-black-text))]">
              {user.display_name}
            </h1>
            <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">@{user.username}</p>
            <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[rgb(var(--color-polar))] border border-[rgb(var(--color-swan))]">
              <SpanishFlagIcon className="w-5 h-4" />
              <span className="text-xs font-extrabold text-[rgb(var(--color-eel))]">
                Learning Spanish
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div>
        <h2 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-3">Statistics</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3">
            <StreakFlameIcon active={user.current_streak > 0} className="w-8 h-8 shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.current_streak}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Day streak</p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3">
            <Zap className="w-8 h-8 text-[#FFC700] fill-[#FFC700] shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.total_xp}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Total XP</p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#94A3B8] fill-[#CBD5E1] shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.league_name}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Current league</p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3">
            <BookCheck className="w-8 h-8 text-[#58CC02] shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {lessons_completed} / {total_lessons}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Lessons done</p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day XP Activity Chart */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-5">
        <h2 className="text-lg font-black text-[rgb(var(--color-black-text))] mb-4">
          Last 7 Days XP
        </h2>
        <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
          {weekly_history.map((day) => {
            const heightPct = Math.max(8, Math.round((day.xp_earned / maxXp) * 100));
            const label = new Date(`${day.activity_date}T00:00:00`).toLocaleDateString("en-US", {
              weekday: "short",
            });
            return (
              <div
                key={day.activity_date}
                className="flex flex-col items-center gap-1.5 h-full justify-end"
              >
                <span className="text-[11px] font-extrabold text-[rgb(var(--color-wolf))]">
                  {day.xp_earned}
                </span>
                <div className="w-full max-w-[32px] flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      day.goal_met
                        ? "bg-[#58CC02]"
                        : day.xp_earned > 0
                          ? "bg-[#FFC700]"
                          : "bg-[rgb(var(--color-swan))]"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-[rgb(var(--color-wolf))]">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements */}
      <div>
        <h2 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-3">
          Achievements
        </h2>
        <div className="space-y-3">
          {achievements.map((ach) => {
            const pct = Math.min(100, Math.round((ach.progress_value / ach.target_value) * 100));
            return (
              <div
                key={ach.code}
                className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-4"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    ach.unlocked ? "" : "opacity-40 grayscale"
                  }`}
                  style={{ backgroundColor: ach.badge_color }}
                >
                  <Award className="w-7 h-7 text-white" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-extrabold text-[rgb(var(--color-black-text))]">
                      {ach.title}
                    </h3>
                    <span className="text-xs font-extrabold text-[rgb(var(--color-wolf))]">
                      {ach.progress_value} / {ach.target_value}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[rgb(var(--color-wolf))] mb-2">
                    {ach.description}
                  </p>
                  <div className="h-3 rounded-full bg-[rgb(var(--color-swan))] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: ach.badge_color }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
