"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Flame, Settings, Sparkles, Users } from "lucide-react";
import React from "react";

import {
  CompanionCharacter,
  GemIcon,
  LeaderboardShieldsTrio,
  LeagueShieldIcon,
  LightningBoltIcon,
  MascotWithConfetti,
  ShopPowerUpTimerIcon,
  StreakFlameIcon,
  SuperDuoMascot,
  TreasureChestIcon,
} from "@/components/icons/DuoIcons";
import { TopStatsBar } from "@/components/layout/TopStatsBar";
import type { UserSummary } from "@/features/gamification/types";
import type { LeaderboardResponse } from "@/features/leaderboard/types";
import { useProfileQuery } from "@/features/profile/hooks";
import { useUiStore } from "@/stores/uiStore";

function SuperPromoCard() {
  return (
    <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
      <div className="flex items-start justify-between gap-2.5 mb-3.5">
        <div className="flex-1">
          <span className="inline-block -skew-x-6 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#58CC02] via-[#1CB0F6] to-[#CE82FF] text-white text-[10.5px] font-black uppercase tracking-wider mb-2">
            SUPER
          </span>
          <h3 className="font-black text-[16px] min-[1280px]:text-[17px] text-[rgb(var(--color-black-text))] leading-snug mb-1">
            Try Super for free
          </h3>
          <p className="text-[13px] min-[1280px]:text-[13.5px] text-[rgb(var(--color-wolf))] font-semibold leading-snug">
            No ads, personalized practice, and unlimited Legendary!
          </p>
        </div>
        <SuperDuoMascot size={78} className="shrink-0 -mr-1 -mt-1" />
      </div>

      <Link
        href="/shop"
        className="duo-btn-3d w-full h-[42px] bg-[#3B4EFF] text-white border-b-4 border-[#2736BA] hover:brightness-110 text-[12.5px]"
      >
        START MY FREE MONTH
      </Link>
    </div>
  );
}

function LeagueSummaryCard({ user, userRank }: { user?: UserSummary; userRank?: number }) {
  return (
    <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-black text-[16px] min-[1280px]:text-[17px] text-[rgb(var(--color-black-text))]">
          {user?.league_name ?? "Silver League"}
        </h3>
        <Link
          href="/leaderboard"
          className="text-[11.5px] min-[1280px]:text-[12px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
        >
          View League
        </Link>
      </div>
      <div className="flex items-center gap-3.5">
        <LeagueShieldIcon color="#C2D1DD" accent="#E0EAF3" className="w-10 h-12 shrink-0" />
        <div className="text-[13px] min-[1280px]:text-[13.5px]">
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
        <h3 className="font-black text-[16px] min-[1280px]:text-[17px] text-[rgb(var(--color-black-text))]">
          Daily Quests
        </h3>
        <Link
          href="/quests"
          className="text-[11.5px] min-[1280px]:text-[12px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <LightningBoltIcon className="w-9 h-9 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] min-[1280px]:text-[13.5px] font-extrabold text-[rgb(var(--color-black-text))] mb-1.5">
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
  const pushToast = useUiStore((s) => s.pushToast);
  const { data: profile } = useProfileQuery();

  const dailyEarned = user?.daily_xp_earned ?? 0;
  const dailyGoal = user?.daily_xp_goal ?? 50;
  const goalPct = Math.min(100, Math.round((dailyEarned / dailyGoal) * 100));
  const userRank = leaderboard?.entries.find((e) => e.is_current_user)?.rank;

  const renderSectionCards = () => {
    if (pathname.startsWith("/sounds")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center justify-between gap-2.5 mb-3">
              <div className="flex-1 min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-md bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-macaw))] text-[10px] font-black uppercase tracking-wider mb-1.5">
                  PHONETICS TIP
                </span>
                <h3 className="font-black text-[16px] min-[1280px]:text-[17px] text-[rgb(var(--color-black-text))] leading-snug">
                  Practice with Lily
                </h3>
                <p className="text-[12.5px] font-semibold text-[rgb(var(--color-wolf))] mt-1 leading-snug">
                  Roll your &ldquo;rr&rdquo; in perro and keep &ldquo;h&rdquo; silent in hola.
                </p>
              </div>
              <CompanionCharacter variant="lily" size={86} className="shrink-0" />
            </div>
            <Link
              href="/learn"
              className="duo-btn-3d w-full h-[40px] bg-[rgb(var(--color-macaw))] text-white border-b-4 border-[rgb(var(--color-macaw-shadow))] text-[12px]"
            >
              BACK TO PATH
            </Link>
          </div>
          <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
          <SuperPromoCard />
        </>
      );
    }

    if (pathname.startsWith("/leaderboard")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex flex-col items-center text-center mb-3">
              <LeaderboardShieldsTrio className="w-40 h-24 mb-1.5" />
              <h3 className="font-black text-[16.5px] text-[rgb(var(--color-black-text))]">
                {userRank ? `Currently #${userRank}` : "Weekly Promotion"}
              </h3>
              <p className="text-[12.5px] font-semibold text-[rgb(var(--color-wolf))] mt-1">
                Top 3 advance to Gold League ({leaderboard?.resets_in_days ?? 3} days remaining).
              </p>
            </div>
            <Link
              href="/learn"
              className="duo-btn-3d w-full h-[40px] bg-[rgb(var(--color-owl))] text-white border-b-4 border-[rgb(var(--color-owl-shadow))] text-[12px]"
            >
              EARN XP TO CLIMB
            </Link>
          </div>
          <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
          <SuperPromoCard />
        </>
      );
    }

    if (pathname.startsWith("/quests")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                Your Daily Goal
              </h3>
              <Link
                href="/settings"
                className="text-[11.5px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
              >
                Adjust
              </Link>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <StreakFlameIcon
                active={(user?.current_streak ?? 0) > 0}
                className="w-9 h-10 shrink-0"
              />
              <div>
                <p className="font-extrabold text-[14px] text-[rgb(var(--color-black-text))]">
                  {dailyGoal} XP Daily Target
                </p>
                <p className="text-[12.5px] font-bold text-[rgb(var(--color-wolf))]">
                  {user?.current_streak ?? 0} day streak • {dailyEarned} XP today
                </p>
              </div>
            </div>
            <Link
              href="/learn"
              className="duo-btn-3d w-full h-[40px] bg-[rgb(var(--color-macaw))] text-white border-b-4 border-[rgb(var(--color-macaw-shadow))] text-[12px]"
            >
              COMPLETE A LESSON
            </Link>
          </div>
          <LeagueSummaryCard user={user} userRank={userRank} />
          <SuperPromoCard />
        </>
      );
    }

    if (pathname.startsWith("/shop")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                Your Wallet
              </h3>
              <span className="inline-flex items-center gap-1 text-[14px] font-black text-[rgb(var(--color-macaw))]">
                <GemIcon className="w-4 h-4" />
                <span>{user?.gems ?? 0}</span>
              </span>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <ShopPowerUpTimerIcon className="w-11 h-11 shrink-0" />
              <div>
                <p className="font-extrabold text-[14px] text-[rgb(var(--color-black-text))]">
                  Earn more Gems
                </p>
                <p className="text-[12.5px] font-semibold text-[rgb(var(--color-wolf))]">
                  Complete lessons & daily quests to stock up for refills.
                </p>
              </div>
            </div>
            <Link
              href="/learn"
              className="duo-btn-3d w-full h-[40px] bg-[rgb(var(--color-owl))] text-white border-b-4 border-[rgb(var(--color-owl-shadow))] text-[12px]"
            >
              PRACTICE FOR REWARDS
            </Link>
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
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center justify-between gap-2.5">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[rgb(var(--color-owl))] mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span>CELEBRATION</span>
                </span>
                <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                  Duo is cheering!
                </h3>
                <p className="text-[12.5px] font-semibold text-[rgb(var(--color-wolf))] mt-1">
                  {user?.total_xp ?? 0} total XP earned on your Spanish journey!
                </p>
              </div>
              <MascotWithConfetti size={92} className="shrink-0" />
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[rgb(var(--color-iguana))] flex items-center justify-center text-[rgb(var(--color-macaw))]">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-[15.5px] text-[rgb(var(--color-black-text))]">
                  Add friends
                </h3>
                <p className="text-[12px] font-bold text-[rgb(var(--color-wolf))]">
                  Learning is more fun together
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => pushToast("Friend invites & social search coming soon!", "blue")}
              className="duo-btn-3d w-full h-[38px] bg-[rgb(var(--color-snow))] text-[rgb(var(--color-macaw))] border-2 border-[rgb(var(--color-swan))] border-b-4 border-b-[rgb(var(--color-locked-lip))] hover:bg-[rgb(var(--color-polar))] text-[11.5px]"
            >
              FIND FRIENDS (COMING SOON)
            </button>
          </div>

          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFC700]/15 flex items-center justify-center text-[#FFAA00]">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-[15.5px] text-[rgb(var(--color-black-text))]">
                  {unlockedCount} / {totalCount} Badges
                </h3>
                <p className="text-[12.5px] font-bold text-[rgb(var(--color-wolf))]">
                  Keep completing lessons to unlock more!
                </p>
              </div>
            </div>
          </div>
        </>
      );
    }

    if (pathname.startsWith("/settings")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <Settings className="w-5 h-5 text-[rgb(var(--color-macaw))]" />
              <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                Account Overview
              </h3>
            </div>
            <ul className="space-y-2 text-[13px] font-bold text-[rgb(var(--color-wolf))]">
              <li className="flex justify-between">
                <span>Daily Goal</span>
                <span className="text-[rgb(var(--color-black-text))]">{dailyGoal} XP</span>
              </li>
              <li className="flex justify-between">
                <span>Sound Effects</span>
                <span className="text-[rgb(var(--color-black-text))]">
                  {user?.sound_enabled !== false ? "On" : "Off"}
                </span>
              </li>
              <li className="flex justify-between">
                <span>Course</span>
                <span className="text-[rgb(var(--color-black-text))]">Spanish (ES)</span>
              </li>
            </ul>
          </div>
          <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
          <SuperPromoCard />
        </>
      );
    }

    if (pathname.startsWith("/guidebook")) {
      return (
        <>
          <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 min-[1280px]:p-5">
            <div className="flex items-center gap-3 mb-3">
              <Flame className="w-6 h-6 text-[#FF9600] shrink-0" />
              <div>
                <h3 className="font-black text-[16px] text-[rgb(var(--color-black-text))]">
                  Ready to practice?
                </h3>
                <p className="text-[12.5px] font-semibold text-[rgb(var(--color-wolf))]">
                  Jump back onto your learning path after reviewing phrases.
                </p>
              </div>
            </div>
            <Link
              href="/learn"
              className="duo-btn-3d w-full h-[40px] bg-[rgb(var(--color-owl))] text-white border-b-4 border-[rgb(var(--color-owl-shadow))] text-[12px]"
            >
              RETURN TO LEARN
            </Link>
          </div>
          <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
          <LeagueSummaryCard user={user} userRank={userRank} />
        </>
      );
    }

    // Default (/learn, /practice)
    return (
      <>
        <SuperPromoCard />
        <LeagueSummaryCard user={user} userRank={userRank} />
        <DailyQuestsCard dailyEarned={dailyEarned} dailyGoal={dailyGoal} goalPct={goalPct} />
      </>
    );
  };

  return (
    <aside className="hidden min-[1054px]:flex flex-col gap-4 w-[310px] min-[1280px]:w-[344px] min-[1440px]:w-[360px] shrink-0 sticky top-0 h-fit py-5 min-[1280px]:py-6">
      <TopStatsBar user={user} />

      {renderSectionCards()}

      {/* Subtle Footer Links */}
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
