"use client";

import Link from "next/link";
import React from "react";

import {
  LeagueShieldIcon,
  LightningBoltIcon,
  SuperDuoMascot,
  TreasureChestIcon,
} from "@/components/icons/DuoIcons";
import { TopStatsBar } from "@/components/layout/TopStatsBar";
import type { LeaderboardResponse } from "@/features/leaderboard/types";
import type { UserSummary } from "@/features/gamification/types";

export function RightRail({
  user,
  leaderboard,
}: {
  user?: UserSummary;
  leaderboard?: LeaderboardResponse;
}) {
  const dailyEarned = user?.daily_xp_earned ?? 0;
  const dailyGoal = user?.daily_xp_goal ?? 50;
  const goalPct = Math.min(100, Math.round((dailyEarned / dailyGoal) * 100));

  const userRank = leaderboard?.entries.find((e) => e.is_current_user)?.rank;

  return (
    <aside className="hidden min-[1054px]:flex flex-col gap-5 min-[1280px]:gap-6 w-[380px] min-[1280px]:w-[420px] min-[1440px]:w-[448px] min-[1536px]:w-[468px] shrink-0 sticky top-0 h-fit py-6 min-[1280px]:py-7">
      <TopStatsBar user={user} />

      {/* 1. Try Super for free — matching reference screenshot top card */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 min-[1280px]:p-7">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex-1">
            <span className="inline-block -skew-x-6 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#58CC02] via-[#1CB0F6] to-[#CE82FF] text-white text-[12px] font-black uppercase tracking-wider mb-3">
              SUPER
            </span>
            <h3 className="font-black text-[20px] min-[1280px]:text-[21px] text-[rgb(var(--color-black-text))] leading-snug mb-2">
              Try Super for free
            </h3>
            <p className="text-[15.5px] min-[1280px]:text-[16px] text-[rgb(var(--color-wolf))] font-semibold leading-snug">
              No ads, personalized practice, and unlimited Legendary!
            </p>
          </div>
          <SuperDuoMascot size={96} className="shrink-0 -mr-1 -mt-1" />
        </div>

        <Link
          href="/shop"
          className="duo-btn-3d w-full h-[52px] bg-[#3B4EFF] text-white border-b-4 border-[#2736BA] hover:brightness-110 text-[15px]"
        >
          START MY FREE MONTH
        </Link>
      </div>

      {/* 2. Silver League Card */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 min-[1280px]:p-7">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-[20px] min-[1280px]:text-[21px] text-[rgb(var(--color-black-text))]">
            {user?.league_name ?? "Silver League"}
          </h3>
          <Link
            href="/leaderboard"
            className="text-[13.5px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
          >
            View League
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <LeagueShieldIcon color="#94A3B8" accent="#CBD5E1" className="w-12 h-14 shrink-0" />
          <div className="text-[15.5px] min-[1280px]:text-[16px]">
            <p className="font-extrabold text-[rgb(var(--color-black-text))]">
              {userRank ? `You're ranked #${userRank}!` : "Competing this week"}
            </p>
            <p className="text-[rgb(var(--color-wolf))] font-bold mt-0.5">
              {user?.weekly_xp ?? 0} XP earned this week
            </p>
          </div>
        </div>
      </div>

      {/* 3. Daily Quests Card */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 min-[1280px]:p-7">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-[20px] min-[1280px]:text-[21px] text-[rgb(var(--color-black-text))]">
            Daily Quests
          </h3>
          <Link
            href="/quests"
            className="text-[13.5px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
          >
            View All
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <LightningBoltIcon className="w-11 h-11 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[15.5px] min-[1280px]:text-[16px] font-extrabold text-[rgb(var(--color-black-text))] mb-2">
              Earn {dailyGoal} XP
            </p>
            <div className="flex items-center">
              <div className="relative h-[22px] flex-1 rounded-l-full bg-[rgb(var(--color-swan))] overflow-hidden">
                <div
                  className="h-full rounded-l-full bg-[#FFC700] transition-all duration-500"
                  style={{ width: `${goalPct}%` }}
                />
                <span
                  className={`absolute inset-0 flex items-center justify-center text-[11px] font-black ${
                    goalPct >= 45 ? "text-[#3C3C3C]" : "text-[rgb(var(--color-wolf))]"
                  }`}
                >
                  {dailyEarned} / {dailyGoal}
                </span>
              </div>
              <TreasureChestIcon
                unlocked={dailyEarned >= dailyGoal}
                className="w-10 h-9 -ml-1.5 shrink-0 z-10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Footer Links */}
      <div className="w-full flex items-center justify-between px-2 pt-1 text-[12.5px] min-[1280px]:text-[13px] font-black uppercase tracking-wider text-[rgb(var(--color-hare))] whitespace-nowrap">
        <Link href="/profile" className="hover:text-[rgb(var(--color-wolf))]">
          Profile
        </Link>
        <Link href="/sounds" className="hover:text-[rgb(var(--color-wolf))]">
          Sounds
        </Link>
        <Link href="/quests" className="hover:text-[rgb(var(--color-wolf))]">
          Quests
        </Link>
        <Link href="/shop" className="hover:text-[rgb(var(--color-wolf))]">
          Shop
        </Link>
        <Link href="/settings" className="hover:text-[rgb(var(--color-wolf))]">
          Settings
        </Link>
      </div>
    </aside>
  );
}
