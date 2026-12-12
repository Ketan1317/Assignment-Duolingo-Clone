"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Settings, Sun } from "lucide-react";
import React, { useState } from "react";

import { NavIcon } from "@/components/icons/DuoIcons";
import { RightRail } from "@/components/layout/RightRail";
import { TopStatsBar } from "@/components/layout/TopStatsBar";
import { useMeQuery } from "@/features/gamification/hooks";
import { useLeaderboardQuery } from "@/features/leaderboard/hooks";
import { useUiStore } from "@/stores/uiStore";

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  icon: "learn" | "practice" | "leaderboard" | "quests" | "shop" | "profile";
}> = [
  { href: "/learn", label: "Learn", icon: "learn" },
  { href: "/practice", label: "Practice", icon: "practice" },
  { href: "/leaderboard", label: "Leaderboards", icon: "leaderboard" },
  { href: "/quests", label: "Quests", icon: "quests" },
  { href: "/shop", label: "Shop", icon: "shop" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const darkMode = useUiStore((s) => s.darkMode);
  const toggleDarkMode = useUiStore((s) => s.toggleDarkMode);
  const { data: me } = useMeQuery();
  const { data: leaderboard } = useLeaderboardQuery();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const initial = me?.display_name ? me.display_name.trim()[0].toUpperCase() : "A";

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[rgb(var(--color-snow))]">
      {/* Left Navigation Sidebar (Desktop 256px / Tablet 80px) */}
      <aside className="hidden md:flex flex-col w-20 min-[1054px]:w-[256px] shrink-0 border-r-2 border-[rgb(var(--color-swan))] sticky top-0 h-screen px-3 min-[1054px]:px-4 py-7">
        <Link
          href="/learn"
          aria-label="Learning path"
          className="px-4 mb-6 flex items-center justify-center min-[1054px]:justify-start"
        >
          <span
            className="text-[32px] leading-none font-bold tracking-tight text-[#58CC02] hidden min-[1054px]:inline"
            style={{ fontFamily: "var(--font-display)" }}
          >
            duolingo
          </span>
          <span
            className="text-2xl font-bold text-[#58CC02] min-[1054px]:hidden"
            style={{ fontFamily: "var(--font-display)" }}
          >
            duo
          </span>
        </Link>

        <nav className="flex flex-col gap-2 flex-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const isProfile = item.icon === "profile";
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
                className={`flex items-center justify-center min-[1054px]:justify-start gap-5 px-4 h-[52px] rounded-xl border-2 font-extrabold text-[15px] uppercase tracking-[0.06em] transition-colors ${
                  active
                    ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-macaw))]"
                    : "border-transparent text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                {isProfile ? (
                  <span
                    className={`w-8 h-8 rounded-full border-2 border-dashed flex items-center justify-center text-xs font-black shrink-0 ${
                      active
                        ? "border-[rgb(var(--color-macaw))] text-[rgb(var(--color-macaw))]"
                        : "border-[rgb(var(--color-hare))] text-[rgb(var(--color-wolf))]"
                    }`}
                  >
                    {initial}
                  </span>
                ) : (
                  <NavIcon name={item.icon} className="w-8 h-8 shrink-0" />
                )}
                <span className="hidden min-[1054px]:inline">{item.label}</span>
              </Link>
            );
          })}

          {/* MORE item matching official Duolingo sidebar */}
          <div className="relative">
            <button
              type="button"
              aria-label="More navigation"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
              className={`w-full flex items-center justify-center min-[1054px]:justify-start gap-5 px-4 h-[52px] rounded-xl border-2 font-extrabold text-[15px] uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                pathname === "/settings" || moreOpen
                  ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-macaw))]"
                  : "border-transparent text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))]"
              }`}
            >
              <NavIcon name="settings" className="w-8 h-8 shrink-0" />
              <span className="hidden min-[1054px]:inline">More</span>
            </button>

            {moreOpen && (
              <div className="absolute left-full top-0 ml-2 w-56 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-2 shadow-2xl z-50">
                <Link
                  href="/settings"
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
                >
                  <Settings className="w-4 h-4 text-[rgb(var(--color-macaw))]" />
                  <span>Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    toggleDarkMode();
                    setMoreOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] cursor-pointer"
                >
                  {darkMode ? (
                    <Sun className="w-4 h-4 text-[#FFC700]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#CE82FF]" />
                  )}
                  <span>{darkMode ? "Light Theme" : "Dark Theme"}</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col min-[1054px]:flex-row min-[1054px]:justify-center min-[1054px]:gap-8 min-[1360px]:gap-12 min-[1054px]:px-5 min-[1360px]:px-6">
        <main className="flex-1 min-w-0 max-w-[600px] mx-auto min-[1054px]:mx-0 w-full">
          {/* Mobile & Tablet Top Stats Bar */}
          <header className="min-[1054px]:hidden sticky top-0 z-30 bg-[rgb(var(--color-snow))] border-b-2 border-[rgb(var(--color-swan))] px-4 py-2.5">
            <TopStatsBar user={me} showThemeToggle />
          </header>

          {/* Center Content Column */}
          <div className="max-[1053px]:px-4 sm:max-[1053px]:px-6 py-5 min-[1054px]:py-6 pb-24 md:pb-10">
            {children}
          </div>
        </main>

        {/* Right Rail (Desktop >= 1054px) */}
        <RightRail user={me} leaderboard={leaderboard} />
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[rgb(var(--color-snow))] border-t-2 border-[rgb(var(--color-swan))] flex items-center justify-around px-2">
        {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[5]].map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              onClick={() => setMobileMoreOpen(false)}
              className={`p-2 rounded-xl border-2 ${
                active
                  ? "bg-[rgb(var(--color-polar))] border-[rgb(var(--color-sky-border))]"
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
                ? "bg-[rgb(var(--color-polar))] border-[rgb(var(--color-sky-border))]"
                : "border-transparent"
            }`}
          >
            <NavIcon name="settings" className="w-7 h-7" />
          </button>

          {mobileMoreOpen && (
            <div className="absolute bottom-14 right-0 w-44 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-2 shadow-xl z-40">
              <Link
                href="/quests"
                onClick={() => setMobileMoreOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
              >
                <NavIcon name="quests" className="w-5 h-5" />
                <span>Quests</span>
              </Link>
              <Link
                href="/shop"
                onClick={() => setMobileMoreOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
              >
                <NavIcon name="shop" className="w-5 h-5" />
                <span>Shop</span>
              </Link>
              <Link
                href="/settings"
                onClick={() => setMobileMoreOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
              >
                <NavIcon name="settings" className="w-5 h-5" />
                <span>Settings</span>
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
