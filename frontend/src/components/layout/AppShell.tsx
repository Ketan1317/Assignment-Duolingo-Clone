"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";

import { NavIcon } from "@/components/icons/DuoIcons";
import { RightRail } from "@/components/layout/RightRail";
import { TopStatsBar } from "@/components/layout/TopStatsBar";
import { api } from "@/lib/api";

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  icon: "learn" | "practice" | "leaderboard" | "quests" | "shop" | "profile" | "settings";
}> = [
  { href: "/learn", label: "Learn", icon: "learn" },
  { href: "/practice", label: "Practice", icon: "practice" },
  { href: "/leaderboard", label: "Leaderboards", icon: "leaderboard" },
  { href: "/quests", label: "Quests", icon: "quests" },
  { href: "/shop", label: "Shop", icon: "shop" },
  { href: "/profile", label: "Profile", icon: "profile" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.getMe });
  const { data: leaderboard } = useQuery({ queryKey: ["leaderboard"], queryFn: api.getLeaderboard });
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col md:flex-row justify-center max-w-[1440px] mx-auto bg-[rgb(var(--color-snow))]">
      {/* Left Navigation Sidebar (Desktop 256px / Tablet 80px) */}
      <aside className="hidden md:flex flex-col w-20 min-[1054px]:w-[256px] shrink-0 border-r-2 border-[rgb(var(--color-swan))] sticky top-0 h-screen px-3 min-[1054px]:px-4 py-6">
        <Link
          href="/learn"
          className="px-3 mb-7 flex items-center justify-center min-[1054px]:justify-start"
        >
          <span
            className="text-[28px] font-bold tracking-tight text-[rgb(var(--color-owl))] hidden min-[1054px]:inline"
            style={{ fontFamily: "var(--font-display)" }}
          >
            duolingo
          </span>
          <span
            className="text-2xl font-bold text-[rgb(var(--color-owl))] min-[1054px]:hidden"
            style={{ fontFamily: "var(--font-display)" }}
          >
            duo
          </span>
        </Link>

        <nav className="flex flex-col gap-1.5 flex-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-center min-[1054px]:justify-start gap-4 px-3 py-2.5 rounded-xl border-2 font-extrabold text-[14px] uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-macaw))]"
                    : "border-transparent text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                <NavIcon name={item.icon} className="w-8 h-8 shrink-0" />
                <span className="hidden min-[1054px]:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {me && (
          <div className="hidden min-[1054px]:flex items-center gap-3 px-3 py-3 rounded-xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))]">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
              style={{ backgroundColor: me.avatar_color }}
            >
              {me.display_name
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold truncate text-[rgb(var(--color-black-text))]">
                {me.display_name}
              </p>
              <p className="text-xs font-bold text-[rgb(var(--color-wolf))]">{me.total_xp} Total XP</p>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile & Tablet Top Stats Bar */}
      <header className="min-[1054px]:hidden sticky top-0 z-30 bg-[rgb(var(--color-snow))] border-b-2 border-[rgb(var(--color-swan))] px-4 py-2.5">
        <TopStatsBar user={me} />
      </header>

      {/* Center Content Column */}
      <main className="flex-1 max-w-[1056px] min-w-0 px-4 sm:px-6 py-6 pb-24 md:pb-10">
        <div className="max-w-[600px] mx-auto">{children}</div>
      </main>

      {/* Right Rail (Desktop >= 1054px) */}
      <RightRail user={me} leaderboard={leaderboard} />

      {/* Mobile Bottom Tab Navigation (4 Primary + More Menu covering Quests, Shop, Settings) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[rgb(var(--color-snow))] border-t-2 border-[rgb(var(--color-swan))] flex items-center justify-around px-2">
        {[
          NAV_ITEMS[0], // Learn
          NAV_ITEMS[1], // Practice
          NAV_ITEMS[2], // Leaderboards
          NAV_ITEMS[5], // Profile
        ].map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              onClick={() => setMobileMoreOpen(false)}
              className={`p-2 rounded-xl border-2 ${
                active
                  ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))]"
                  : "border-transparent"
              }`}
            >
              <NavIcon name={item.icon} className="w-7 h-7" />
            </Link>
          );
        })}

        <div className="relative">
          <button
            type="button"
            aria-label="More navigation"
            onClick={() => setMobileMoreOpen((v) => !v)}
            className={`p-2 rounded-xl border-2 cursor-pointer ${
              ["/quests", "/shop", "/settings"].includes(pathname) || mobileMoreOpen
                ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))]"
                : "border-transparent"
            }`}
          >
            <NavIcon name="settings" className="w-7 h-7" />
          </button>

          {mobileMoreOpen && (
            <div className="absolute bottom-14 right-0 w-44 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-2 shadow-xl z-40">
              {[NAV_ITEMS[3], NAV_ITEMS[4], NAV_ITEMS[6]].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMoreOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
                >
                  <NavIcon name={item.icon} className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
