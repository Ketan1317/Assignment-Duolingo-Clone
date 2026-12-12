"use client";

import Link from "next/link";
import { Award, BookCheck, Flame, Pencil, Sparkles, Trophy, Zap } from "lucide-react";
import React from "react";

import {
  LeagueShieldIcon,
  LightningBoltIcon,
  ProfileAvatarSilhouette,
  SpanishFlagIcon,
  StreakFlameIcon,
} from "@/components/icons/DuoIcons";
import { ProfileFamilyCard } from "@/components/profile/ProfileFamilyCard";
import { LoadError } from "@/components/ui/LoadError";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useProfileQuery } from "@/features/profile/hooks";

const BADGE_ICONS = new Map([
  ["streak", Flame],
  ["xp", Zap],
  ["mastery", Trophy],
  ["accuracy", Sparkles],
]);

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
      {/* Top Banner matching duolingo.com/profile */}
      <div>
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] h-44 relative flex items-end justify-center overflow-hidden">
          <ProfileAvatarSilhouette className="w-36 h-36 -mb-1" />
          <Link
            href="/settings"
            aria-label="Edit profile settings"
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] hover:bg-[rgb(var(--color-polar))] flex items-center justify-center text-[rgb(var(--color-wolf))]"
          >
            <Pencil className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex items-start justify-between gap-4 pt-5 pb-6 border-b-2 border-[rgb(var(--color-swan))]">
          <div>
            <h1 className="text-2xl font-black text-[rgb(var(--color-black-text))]">
              {user.display_name}
            </h1>
            <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">@{user.username}</p>
            <p className="text-xs font-bold text-[rgb(var(--color-hare))] mt-1">
              Learning Spanish • Daily goal {user.daily_xp_goal} XP
            </p>
          </div>

          <SpanishFlagIcon className="w-9 h-7 mt-1 shrink-0" />
        </div>
      </div>

      {/* Statistics 2x2 Grid */}
      <div>
        <h2 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-3.5">
          Statistics
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3.5">
            <StreakFlameIcon active={user.current_streak > 0} className="w-8 h-8 shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.current_streak}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Day streak</p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3.5">
            <LightningBoltIcon className="w-8 h-8 shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.total_xp}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Total XP</p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3.5">
            <LeagueShieldIcon color="#94A3B8" accent="#CBD5E1" className="w-8 h-9 shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.league_name}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Current league</p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-4 flex items-center gap-3.5">
            <BookCheck className="w-8 h-8 text-[rgb(var(--color-owl))] shrink-0" />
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
                        ? "bg-[rgb(var(--color-owl))]"
                        : day.xp_earned > 0
                          ? "bg-[rgb(var(--color-bee))]"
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

      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-xl font-black text-[rgb(var(--color-black-text))]">Achievements</h2>
          <span className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))]">
            {achievements.filter((a) => a.unlocked).length} Unlocked
          </span>
        </div>
        <ul className="divide-y divide-[rgb(var(--color-swan))] rounded-2xl border-2 border-[rgb(var(--color-swan))]">
          {achievements.map((ach) => {
            const pct = Math.min(100, Math.round((ach.progress_value / ach.target_value) * 100));
            const BadgeIcon = BADGE_ICONS.get(ach.category) ?? Award;
            return (
              <li key={ach.code} className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
                <div
                  className="grid size-12 shrink-0 place-items-center rounded-xl border-b-4 border-black/20 text-slate-950 sm:size-14"
                  style={{ backgroundColor: ach.badge_color }}
                >
                  <BadgeIcon aria-hidden="true" className="size-6" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2">
                    <h3 className="font-black text-base text-[rgb(var(--color-black-text))]">
                      {ach.title}
                    </h3>
                    <span className="text-xs font-extrabold text-[rgb(var(--color-wolf))]">
                      {ach.unlocked ? "Unlocked · " : ""}
                      {ach.progress_value}/{ach.target_value}
                    </span>
                  </div>
                  <div className="mb-2">
                    <ProgressBar
                      percent={pct}
                      barColor={ach.badge_color}
                      heightClassName="h-2"
                      ariaLabel={`${ach.title} progress`}
                    />
                  </div>
                  <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                    {ach.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="min-[1054px]:hidden">
        <ProfileFamilyCard />
      </div>
    </div>
  );
}
