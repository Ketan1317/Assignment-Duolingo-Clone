"use client";

import { ArrowDown, ArrowUp, CalendarClock } from "lucide-react";
import { Fragment, useState } from "react";

import { AvatarCharacter } from "@/components/avatar/AvatarCharacter";
import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import { Button } from "@/components/ui/Button";
import { LoadError } from "@/components/ui/LoadError";
import { MascotLoader } from "@/components/ui/MascotLoader";
import { useLeaderboardQuery } from "@/features/leaderboard/hooks";

export default function LeaderboardPage() {
  const [offset, setOffset] = useState(0);
  const limit = 25;
  const { data, isLoading, isError, refetch } = useLeaderboardQuery(limit, offset);

  if (isError) return <LoadError label="the leaderboard" retry={() => void refetch()} />;
  if (isLoading || !data) return <MascotLoader label="Loading rankings…" />;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center gap-3 border-b-2 border-[rgb(var(--color-swan))] pb-4 sm:gap-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[rgb(var(--color-polar))]">
          <ArtworkIcon name="nav-leaderboard" className="size-10" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl leading-tight font-black">{data.league_name}</h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[rgb(var(--color-wolf))]">
            <CalendarClock aria-hidden="true" className="size-4" />
            {data.resets_in_days} {data.resets_in_days === 1 ? "day" : "days"} left
          </p>
        </div>
        {data.current_user_rank && (
          <p className="rounded-xl bg-[rgb(var(--color-iguana))] px-3 py-1.5 text-sm font-black">
            Your rank #{data.current_user_rank}
          </p>
        )}
      </header>

      {data.entries.length === 0 ? (
        <p role="status">No rankings on this page.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border-2 border-[rgb(var(--color-swan))]">
          <table className="w-full table-fixed text-left">
            <thead className="bg-[rgb(var(--color-polar))] text-xs font-black text-[rgb(var(--color-wolf))]">
              <tr>
                <th scope="col" className="w-12 py-3 text-center">Rank</th>
                <th scope="col" className="px-2 py-3">Learner</th>
                <th scope="col" className="w-24 py-3 pr-3 text-right">Weekly XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgb(var(--color-swan))]">
              {data.entries.map((entry, index) => {
                const showZone = data.entries[index - 1]?.zone !== entry.zone && entry.zone !== "safe";
                const promotion = entry.zone === "promotion";
                const ZoneIcon = promotion ? ArrowUp : ArrowDown;
                return (
                  <Fragment key={entry.user_id}>
                    {showZone && (
                      <tr className="bg-[rgb(var(--color-polar))]">
                        <td colSpan={3} className="px-3 py-2 text-xs font-black text-[rgb(var(--color-wolf))]">
                          <span className="inline-flex items-center gap-1.5">
                            <ZoneIcon
                              aria-hidden="true"
                              className={`size-4 ${promotion ? "text-[rgb(var(--color-tree-frog))]" : "text-[rgb(var(--color-cardinal))]"}`}
                            />
                            {promotion ? "Promotion zone" : "Demotion zone"}
                          </span>
                        </td>
                      </tr>
                    )}
                    <tr className={entry.is_current_user ? "bg-[rgb(var(--color-iguana))]" : undefined}>
                      <td className="py-2.5 text-center text-sm font-black tabular-nums">{entry.rank}</td>
                      <td className="px-2 py-2.5">
                        <div className="flex min-w-0 items-center gap-2">
                          {entry.avatar_config ? (
                            <span
                              aria-hidden="true"
                              className="size-8 shrink-0 overflow-hidden rounded-full border border-[rgb(var(--color-swan))]"
                            >
                              <AvatarCharacter config={entry.avatar_config} variant="badge" className="size-8" />
                            </span>
                          ) : (
                            <span
                              aria-hidden="true"
                              className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-black text-slate-950"
                              style={{ backgroundColor: entry.avatar_color }}
                            >
                              {entry.display_name
                                .trim()
                                .split(/\s+/)
                                .slice(0, 2)
                                .map((part) => part[0])
                                .join("")}
                            </span>
                          )}
                          <span className="min-w-0 truncate text-sm font-bold" title={entry.display_name}>
                            {entry.display_name}
                          </span>
                          {entry.is_current_user && <span className="shrink-0 text-xs font-black text-[rgb(var(--color-wolf))]">You</span>}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-right text-sm font-black tabular-nums">{entry.weekly_xp.toLocaleString("en-US")}</td>
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {(offset > 0 || data.total_entries > limit) && (
        <nav aria-label="Leaderboard pages" className="flex justify-between gap-3">
          <Button variant="outline" className="disabled:opacity-50" type="button" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - limit))}>
            Previous
          </Button>
          <Button variant="outline" className="disabled:opacity-50" type="button" disabled={offset + limit >= data.total_entries} onClick={() => setOffset(offset + limit)}>
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
