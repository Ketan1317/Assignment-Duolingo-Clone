"use client";

import { ArrowDown, ArrowUp, Clock3 } from "lucide-react";
import { Fragment, useState } from "react";

import { AvatarCharacter } from "@/components/avatar/AvatarCharacter";
import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import { Button } from "@/components/ui/Button";
import { LoadError } from "@/components/ui/LoadError";
import { MascotLoader } from "@/components/ui/MascotLoader";
import { useLeaderboardQuery } from "@/features/leaderboard/hooks";

const PODIUM_COLORS: Record<number, string> = {
  1: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
  2: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  3: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-300",
};

export default function LeaderboardPage() {
  const [offset, setOffset] = useState(0);
  const limit = 25;
  const { data, isLoading, isError, refetch } = useLeaderboardQuery(limit, offset);

  if (isError) return <LoadError label="the leaderboard" retry={() => void refetch()} />;
  if (isLoading || !data) return <MascotLoader label="Loading rankings…" />;

  return (
    <div className="mx-auto w-full max-w-[42rem]">
      <header className="flex flex-col items-center px-4 pb-7 pt-2 text-center sm:pb-9 sm:pt-5">
        <ArtworkIcon name="nav-leaderboard" className="size-16 sm:size-[4.5rem]" />
        <h1 className="mt-3 text-2xl leading-tight font-black text-[rgb(var(--color-black-text))] sm:text-3xl">
          {data.league_name}
        </h1>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
          <p className="inline-flex items-center gap-1.5 font-bold text-[rgb(var(--color-wolf))]">
            <Clock3 aria-hidden="true" className="size-4" />
            {data.resets_in_days === 0
              ? "Resets today"
              : `${data.resets_in_days} ${data.resets_in_days === 1 ? "day" : "days"} left`}
          </p>
          {data.current_user_rank != null && (
            <p className="font-extrabold tabular-nums text-[rgb(var(--color-whale))] dark:text-[rgb(var(--color-macaw))]">
              Your rank #{data.current_user_rank}
            </p>
          )}
        </div>
      </header>

      {data.entries.length === 0 ? (
        <p role="status" className="border-t border-[rgb(var(--color-swan))] px-3 py-8 text-center">
          No rankings on this page.
        </p>
      ) : (
        <div className="border-t border-[rgb(var(--color-swan))]">
          <table aria-label="Weekly rankings" className="w-full table-fixed text-left">
            <thead className="text-xs font-extrabold uppercase tracking-wide text-[rgb(var(--color-wolf))]">
              <tr>
                <th scope="col" className="w-12 py-3 text-center sm:w-16">
                  Rank
                </th>
                <th scope="col" className="px-2 py-3">
                  Learner
                </th>
                <th scope="col" className="w-20 py-3 pr-2 text-right sm:w-24 sm:pr-4">
                  Weekly XP
                </th>
              </tr>
            </thead>
            <tbody>
              {data.entries.map((entry, index) => {
                const showZone =
                  data.entries[index - 1]?.zone !== entry.zone && entry.zone !== "safe";
                const promotion = entry.zone === "promotion";
                const ZoneIcon = promotion ? ArrowUp : ArrowDown;
                return (
                  <Fragment key={entry.user_id}>
                    {showZone && (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-2 pb-2 pt-3 text-xs font-extrabold tracking-wide text-[rgb(var(--color-wolf))]"
                        >
                          <div className="flex items-center gap-2 after:h-px after:flex-1 after:bg-[rgb(var(--color-swan))]">
                            <ZoneIcon
                              aria-hidden="true"
                              className={`size-4 ${promotion ? "text-[rgb(var(--color-tree-frog))]" : "text-[rgb(var(--color-cardinal))]"}`}
                            />
                            {promotion ? "Promotion zone" : "Demotion zone"}
                          </div>
                        </td>
                      </tr>
                    )}
                    <tr
                      className={`border-b border-[rgb(var(--color-swan))] last:border-b-0 ${
                        entry.is_current_user ? "bg-[rgb(var(--color-iguana))]" : ""
                      }`}
                    >
                      <td className="py-3 text-center text-sm font-black tabular-nums">
                        <span
                          className={`inline-grid size-7 place-items-center rounded-full ${PODIUM_COLORS[entry.rank] ?? ""}`}
                        >
                          {entry.rank}
                        </span>
                      </td>
                      <th scope="row" className="px-2 py-3 font-normal">
                        <div className="flex min-w-0 items-center gap-2">
                          {entry.avatar_config ? (
                            <span
                              aria-hidden="true"
                              className="size-8 shrink-0 overflow-hidden rounded-full sm:size-9"
                            >
                              <AvatarCharacter
                                config={entry.avatar_config}
                                variant="badge"
                                className="size-full"
                              />
                            </span>
                          ) : (
                            <span
                              aria-hidden="true"
                              className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-black text-slate-950 sm:size-9"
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
                          <span
                            className="min-w-0 truncate text-sm font-extrabold sm:text-base"
                            title={entry.display_name}
                          >
                            {entry.display_name}
                          </span>
                          {entry.is_current_user && (
                            <span className="shrink-0 rounded-full bg-[rgb(var(--color-snow))] px-1.5 py-0.5 text-[11px] font-extrabold text-[rgb(var(--color-whale))] dark:text-[rgb(var(--color-macaw))]">
                              You
                            </span>
                          )}
                        </div>
                      </th>
                      <td className="py-3 pr-2 text-right text-sm font-black tabular-nums sm:pr-4">
                        {entry.weekly_xp.toLocaleString("en-US")}
                      </td>
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {(offset > 0 || data.total_entries > limit) && (
        <nav
          aria-label="Leaderboard pages"
          className="mt-5 flex items-center justify-between gap-2 border-t border-[rgb(var(--color-swan))] pt-4"
        >
          <Button
            variant="outline"
            className="disabled:opacity-50"
            type="button"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - limit))}
          >
            Previous
          </Button>
          <span className="text-center text-xs font-bold tabular-nums">
            Page {Math.floor(data.offset / data.limit) + 1} of{" "}
            {Math.max(1, Math.ceil(data.total_entries / data.limit))}
          </span>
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
