"use client";

import { LoadError } from "@/components/ui/LoadError";

import { ArrowDown, ArrowUp } from "lucide-react";
import React, { useState } from "react";

import { LeaderboardShieldsTrio, StreakFlameIcon } from "@/components/icons/DuoIcons";
import { Button } from "@/components/ui/Button";
import { useLeaderboardQuery } from "@/features/leaderboard/hooks";

export default function LeaderboardPage() {
  const [offset, setOffset] = useState(0);
  const limit = 25;
  const { data, isLoading, isError, refetch } = useLeaderboardQuery(limit, offset);

  if (isError) return <LoadError label="the leaderboard" retry={() => void refetch()} />;

  if (isLoading || !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 rounded-2xl bg-[rgb(var(--color-swan))]" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 rounded-2xl bg-[rgb(var(--color-swan))]" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-6 text-center">
        <div className="flex justify-center mb-2">
          <LeaderboardShieldsTrio className="w-60 h-36" />
        </div>
        <h1 className="text-2xl font-black text-[rgb(var(--color-black-text))]">
          {data.league_name}
        </h1>
        <p className="text-sm font-bold text-[rgb(var(--color-wolf))] mt-1">
          {data.current_user_rank ? `Your rank #${data.current_user_rank} · ` : ""}
          {data.resets_in_days} {data.resets_in_days === 1 ? "day" : "days"} remaining
        </p>
      </div>

      {!data.entries.length && <p role="status">No rankings on this page.</p>}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] overflow-hidden bg-[rgb(var(--color-snow))]">
        {data.entries.map((entry, idx) => {
          const prevZone = idx > 0 ? data.entries[idx - 1].zone : null;
          const showSafeDivider = prevZone === "promotion" && entry.zone !== "promotion";
          const showDemotionDivider = prevZone !== "demotion" && entry.zone === "demotion";

          return (
            <React.Fragment key={entry.user_id}>
              {showSafeDivider && (
                <div className="px-4 py-2 bg-[#ECFDF5] dark:bg-[#193326] border-y-2 border-[rgb(var(--color-swan))] flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider text-[#58A700]">
                  <ArrowUp className="w-4 h-4" />
                  <span>Promotion Zone Cutoff</span>
                </div>
              )}
              {showDemotionDivider && (
                <div className="px-4 py-2 bg-[#FFF1F2] dark:bg-[#381C22] border-y-2 border-[rgb(var(--color-swan))] flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider text-[#EA2B2B]">
                  <ArrowDown className="w-4 h-4" />
                  <span>Demotion Zone</span>
                </div>
              )}

              <div
                className={`flex items-center justify-between px-4 py-3.5 border-b last:border-b-0 border-[rgb(var(--color-swan))] ${
                  entry.is_current_user ? "bg-[rgb(var(--color-iguana))]" : ""
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-7 text-center font-black text-base ${
                      entry.rank === 1
                        ? "text-[#FFC700]"
                        : entry.rank === 2
                          ? "text-[#94A3B8]"
                          : entry.rank === 3
                            ? "text-[#D97706]"
                            : "text-[rgb(var(--color-wolf))]"
                    }`}
                  >
                    {entry.rank}
                  </span>

                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
                    style={{ backgroundColor: entry.avatar_color }}
                  >
                    {entry.display_name
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <div className="min-w-0">
                    <p className="font-extrabold text-[15px] truncate text-[rgb(var(--color-black-text))]">
                      {entry.display_name} {entry.is_current_user && "(You)"}
                    </p>
                    <p className="text-xs font-bold text-[rgb(var(--color-wolf))] flex items-center gap-1">
                      <StreakFlameIcon active={entry.current_streak > 0} className="w-3.5 h-3.5" />
                      <span>{entry.current_streak}d streak</span>
                    </p>
                  </div>
                </div>

                <span className="font-extrabold text-sm text-[rgb(var(--color-eel))] shrink-0">
                  {entry.weekly_xp} XP
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      {(offset > 0 || data.total_entries > limit) && (
        <nav aria-label="Leaderboard pages" className="flex justify-between gap-3">
          <Button
            variant="outline"
            className="disabled:opacity-50"
            type="button"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - limit))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            className="disabled:opacity-50"
            type="button"
            disabled={offset + limit >= data.total_entries}
            onClick={() => setOffset(offset + limit)}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
