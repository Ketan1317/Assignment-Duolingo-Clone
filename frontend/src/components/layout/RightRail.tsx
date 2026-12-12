"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Award } from "lucide-react";
import React, { Suspense } from "react";

import {
  GemIcon,
  LeaderboardShieldsTrio,
  LeagueShieldIcon,
  LightningBoltIcon,
  StreakFlameIcon,
  TreasureChestIcon,
} from "@/components/icons/DuoIcons";
import { TopStatsBar } from "@/components/layout/TopStatsBar";
import type { UserSummary } from "@/features/gamification/types";
import type { LeaderboardResponse } from "@/features/leaderboard/types";
import { useProfileQuery } from "@/features/profile/hooks";
import { ProfileFamilyCard } from "@/components/profile/ProfileFamilyCard";

const SETTINGS_ACCOUNT_LINKS = [
  { key: "preferences", label: "Preferences" },
  { key: "profile", label: "Profile" },
  { key: "notifications", label: "Notifications" },
  { key: "courses", label: "Courses" },
  { key: "schools", label: "Duolingo for Schools" },
  { key: "social", label: "Social accounts" },
  { key: "privacy", label: "Privacy settings" },
];

function SettingsRightCards() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "preferences";

  return (
    <>
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
        <h3 className="font-black text-[17px] text-[rgb(var(--color-wolf))] mb-3">Account</h3>
        <nav aria-label="Account settings navigation" className="flex flex-col gap-1">
          {SETTINGS_ACCOUNT_LINKS.map((item) => {
            const active = activeTab === item.key;
            return (
              <Link
                key={item.key}
                href={`/settings?tab=${item.key}`}
                className={`px-3 py-2 rounded-xl text-[14px] font-extrabold transition-colors ${
                  active
                    ? "bg-[rgb(var(--color-polar))] text-[rgb(var(--color-black-text))]"
                    : "text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
        <h3 className="font-black text-[17px] text-[rgb(var(--color-wolf))] mb-2.5">
          Subscription
        </h3>
        <Link
          href="/shop"
          className="block px-3 py-1.5 rounded-xl text-[14px] font-extrabold text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] transition-colors"
        >
          Choose a plan
        </Link>
      </div>

      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
        <h3 className="font-black text-[17px] text-[rgb(var(--color-wolf))] mb-2.5">Support</h3>
        <Link
          href="/help"
          className="block px-3 py-1.5 rounded-xl text-[14px] font-extrabold text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] transition-colors"
        >
          Help Center
        </Link>
      </div>
    </>
  );
}

function LeagueSummaryCard({ user, userRank }: { user?: UserSummary; userRank?: number }) {
  return (
    <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
          {user?.league_name ?? "Silver League"}
        </h3>
        <Link
          href="/leaderboard"
          className="text-[11.5px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
        >
          View League
        </Link>
      </div>
      <div className="flex items-center gap-3.5">
        <LeagueShieldIcon color="#C2D1DD" accent="#E0EAF3" className="w-10 h-12 shrink-0" />
        <div className="text-[13px]">
          <p className="font-extrabold text-[rgb(var(--color-black-text))]">
            {userRank ? `You're ranked #${userRank}!` : "Competing this week"}
          </p>
          <p className="text-[rgb(var(--color-wolf))] font-bold mt-0.5">
            {user?.weekly_xp ?? 0} XP earned this week
          </p>
        </div>
      </div>
    </div>
  );
}

function DailyQuestsCard({
  dailyEarned,
  dailyGoal,
  goalPct,
}: {
  dailyEarned: number;
  dailyGoal: number;
  goalPct: number;
}) {
  return (
    <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">Daily Quests</h3>
        <Link
          href="/quests"
          className="text-[11.5px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <LightningBoltIcon className="w-9 h-9 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-extrabold text-[rgb(var(--color-black-text))] mb-1.5">
            Earn {dailyGoal} XP
          </p>
          <div className="flex items-center">
            <div className="relative h-[18px] flex-1 rounded-l-full bg-[rgb(var(--color-swan))] overflow-hidden">
              <div
                className="h-full rounded-l-full bg-[#FFC700] transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
              <span
                className={`absolute inset-0 flex items-center justify-center text-[10px] font-black ${
                  goalPct >= 45 ? "text-[#3C3C3C]" : "text-[rgb(var(--color-wolf))]"
                }`}
              >
                {dailyEarned} / {dailyGoal}
              </span>
            </div>
            <TreasureChestIcon
              unlocked={dailyEarned >= dailyGoal}
              className="w-8 h-7 -ml-1.5 shrink-0 z-10"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function RightRail({
  user,
  leaderboard,
}: {
  user?: UserSummary;
  leaderboard?: LeaderboardResponse;
}) {
  const pathname = usePathname();
  const { data: profile } = useProfileQuery();

  const dailyEarned = user?.daily_xp_earned ?? 0;
  const dailyGoal = user?.daily_xp_goal ?? 50;
  const goalPct = Math.min(100, Math.round((dailyEarned / dailyGoal) * 100));
  const userRank = leaderboard?.entries.find((e) => e.is_current_user)?.rank;

  const renderSectionCards = () => {
    if (pathname.startsWith("/leaderboard")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex flex-col items-center text-center">
              <LeaderboardShieldsTrio className="w-36 h-22 mb-1.5" />
              <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                {userRank ? `Ranked #${userRank} this week` : "Weekly League"}
              </h3>
              <p className="text-[12.5px] font-semibold text-[rgb(var(--color-wolf))] mt-1">
                Top 3 advance to Gold League • {leaderboard?.resets_in_days ?? 3} days left
              </p>
            </div>
          </div>
          <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
        </>
      );
    }

    if (pathname.startsWith("/quests")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                Daily Goal
              </h3>
              <Link
                href="/settings"
                className="text-[11.5px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
              >
                Adjust
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <StreakFlameIcon
                active={(user?.current_streak ?? 0) > 0}
                className="w-9 h-10 shrink-0"
              />
              <div>
                <p className="font-extrabold text-[13.5px] text-[rgb(var(--color-black-text))]">
                  {dailyGoal} XP Daily Target
                </p>
                <p className="text-[12.5px] font-bold text-[rgb(var(--color-wolf))]">
                  {user?.current_streak ?? 0} day streak • {dailyEarned} XP today
                </p>
              </div>
            </div>
          </div>
          <LeagueSummaryCard user={user} userRank={userRank} />
        </>
      );
    }

    if (pathname.startsWith("/shop")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                Gem Balance
              </h3>
              <span className="inline-flex items-center gap-1 text-[14px] font-black text-[rgb(var(--color-macaw))]">
                <GemIcon className="w-4 h-4" />
                <span>{user?.gems ?? 0}</span>
              </span>
            </div>
            <p className="text-[12.5px] font-semibold text-[rgb(var(--color-wolf))]">
              Hearts: {user?.hearts ?? 5} / {user?.max_hearts ?? 5}. Complete lessons to earn more
              gems.
            </p>
          </div>
          <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
          <LeagueSummaryCard user={user} userRank={userRank} />
        </>
      );
    }

    if (pathname.startsWith("/profile")) {
      const unlockedCount = profile?.achievements.filter((a) => a.unlocked).length ?? 0;
      const totalCount = profile?.achievements.length ?? 4;

      return (
        <>
          <ProfileFamilyCard />
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFC700]/15 flex items-center justify-center text-[#FFAA00] shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-[15.5px] text-[rgb(var(--color-black-text))]">
                  {unlockedCount} / {totalCount} Achievements
                </h3>
                <p className="text-[12.5px] font-bold text-[rgb(var(--color-wolf))]">
                  {user?.total_xp ?? 0} total XP • {user?.current_streak ?? 0} day streak
                </p>
              </div>
            </div>
          </div>
          <LeagueSummaryCard user={user} userRank={userRank} />
          <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
        </>
      );
    }

    if (pathname.startsWith("/settings")) {
      return (
        <Suspense fallback={null}>
          <SettingsRightCards />
        </Suspense>
      );
    }

    // Default (/learn, /sounds, /guidebook, /practice): Clean Leaderboard + Daily Quests
    return (
      <>
        <LeagueSummaryCard user={user} userRank={userRank} />
        <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
      </>
    );
  };

  return (
    <aside className="hidden min-[1054px]:flex flex-col gap-4 w-[312px] min-[1280px]:w-[344px] shrink-0 sticky top-0 h-fit py-5 min-[1280px]:py-6">
      {!pathname.startsWith("/settings") && <TopStatsBar user={user} />}

      {renderSectionCards()}

      {/* Concise Footer Links */}
      <div className="w-full flex items-center justify-between px-1 pt-1 text-[11px] font-black uppercase tracking-wider text-[rgb(var(--color-hare))] whitespace-nowrap">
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
