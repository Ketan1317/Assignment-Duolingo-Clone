"use client";

import Link from "next/link";
import { Shield, Sparkles, Zap } from "lucide-react";

import { TopStatsBar } from "@/components/layout/TopStatsBar";
import { DuoButton } from "@/components/ui/DuoButton";
import type { LeaderboardResponse, UserSummary } from "@/types/api";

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
    <aside className="hidden min-[1054px]:flex flex-col gap-5 w-[368px] shrink-0 sticky top-0 h-screen py-6 pr-6 pl-4 overflow-y-auto">
      <TopStatsBar user={user} />

      {/* Daily XP Goal Card */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-[17px] text-[rgb(var(--color-black-text))]">Daily Quests</h3>
          <Link href="/quests" className="text-xs font-extrabold uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline">
            View All
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#FFF4CC] flex items-center justify-center shrink-0">
            <Zap className="w-6 h-6 text-[#FF9600] fill-[#FFC700]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-sm font-bold mb-1.5">
              <span className="text-[rgb(var(--color-eel))]">Earn {dailyGoal} XP</span>
              <span className="text-[rgb(var(--color-wolf))]">
                {dailyEarned} / {dailyGoal}
              </span>
            </div>
            <div className="relative h-4 w-full rounded-full bg-[rgb(var(--color-swan))] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FFC700] transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
              <div
                className="absolute top-1 left-2 h-[3px] rounded-full bg-white/40 transition-all duration-500"
                style={{ width: `calc(${Math.max(goalPct - 6, 0)}%)` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard Card */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-[17px] text-[rgb(var(--color-black-text))]">
            {user?.league_name ?? "Silver League"}
          </h3>
          <Link href="/leaderboard" className="text-xs font-extrabold uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline">
            View League
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#EBF8FF] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-[#1CB0F6] fill-[#84D8FF]" />
          </div>
          <div className="text-sm">
            <p className="font-extrabold text-[rgb(var(--color-black-text))]">
              {userRank ? `You're ranked #${userRank}!` : "Competing this week"}
            </p>
            <p className="text-[rgb(var(--color-wolf))] font-semibold">
              {user?.weekly_xp ?? 0} XP earned this week
            </p>
          </div>
        </div>
      </div>

      {/* Super Duolingo Placeholder */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-gradient-to-br from-[#2B1F5C] to-[#1A2A4A] text-white p-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#58CC02] via-[#1CB0F6] to-[#CE82FF] text-[11px] font-black uppercase tracking-wider">
            SUPER
          </span>
          <Sparkles className="w-4 h-4 text-[#CE82FF]" />
        </div>
        <h3 className="font-extrabold text-base mb-1">Try Super for free</h3>
        <p className="text-xs text-white/80 font-semibold mb-4">
          Unlimited hearts, personalized mistake review, and zero ads. (Coming Soon)
        </p>
        <Link href="/shop" className="block">
          <DuoButton variant="blue" fullWidth className="h-11 text-xs">
            Explore Shop
          </DuoButton>
        </Link>
      </div>
    </aside>
  );
}
