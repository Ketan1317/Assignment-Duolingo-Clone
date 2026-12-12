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
import { AvatarCharacter } from "@/components/avatar/AvatarCharacter";
import { ProfileFamilyCard } from "@/components/profile/ProfileFamilyCard";
import { MascotLoader } from "@/components/ui/MascotLoader";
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
    return <MascotLoader label="Loading your profile…" />;
  }

  const { user, joined_on, lessons_completed, total_lessons, weekly_history, achievements } = data;
  const avatarConfig = user.avatar_config;
  const joinedMonth = joined_on
    ? new Date(`${joined_on}T00:00:00Z`).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;
  const maxXp = Math.max(50, ...weekly_history.map((d) => d.xp_earned));

  return (
    <div className="space-y-8">
      <header>
        <div
          className="relative isolate flex min-h-48 items-end justify-center overflow-hidden rounded-2xl bg-[rgb(var(--color-polar))] sm:min-h-60"
          style={{ backgroundColor: avatarConfig?.background_color }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom,rgb(var(--color-macaw)/0.16),transparent_70%)]"
          />
          {avatarConfig ? (
            <AvatarCharacter
              config={avatarConfig}
              transparentBg
              className="h-44 w-44 -mb-3 sm:h-56 sm:w-56"
            />
          ) : (
            <ProfileAvatarSilhouette className="h-44 w-44 -mb-3 sm:h-56 sm:w-56" />
          )}
          <Link
            href="/settings/avatar"
            aria-label="Edit avatar"
            className="absolute top-3 right-3 grid size-11 place-items-center rounded-xl border-2 border-b-4 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] active:translate-y-px sm:top-4 sm:right-4"
          >
            <Pencil aria-hidden="true" className="size-5" />
          </Link>
        </div>

        <div className="flex items-end justify-between gap-3 border-b-2 border-[rgb(var(--color-swan))] pt-5 pb-6 sm:pt-7">
          <div className="min-w-0 break-words">
            <h1 className="text-2xl leading-tight font-black text-[rgb(var(--color-black-text))] sm:text-3xl">
              {user.display_name}
            </h1>
            <p className="mt-1 text-sm font-bold text-[rgb(var(--color-wolf))]">@{user.username}</p>
            {joinedMonth && <p className="mt-2 text-sm font-semibold">Joined {joinedMonth}</p>}
          </div>

          <SpanishFlagIcon className="h-7 w-9 shrink-0" />
        </div>
      </header>

      {/* Statistics 2x2 Grid */}
      <div>
        <h2 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-3.5">
          Statistics
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-3 sm:gap-3.5 sm:p-4">
            <StreakFlameIcon active={user.current_streak > 0} className="w-8 h-8 shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.current_streak}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Day streak</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-3 sm:gap-3.5 sm:p-4">
            <LightningBoltIcon className="w-8 h-8 shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.total_xp}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Total XP</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-3 sm:gap-3.5 sm:p-4">
            <LeagueShieldIcon color="#94A3B8" accent="#CBD5E1" className="w-8 h-9 shrink-0" />
            <div>
              <p className="font-black text-xl text-[rgb(var(--color-black-text))]">
                {user.league_name}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">Current league</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-3 sm:gap-3.5 sm:p-4">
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

      <div className="min-[1054px]:hidden">
        <ProfileFamilyCard />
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
    </div>
  );
}
