"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HelpCircle, LogOut, Moon, Settings, Sun } from "lucide-react";
import React, { useEffect, useState } from "react";

import { AvatarCharacter } from "@/components/avatar/AvatarCharacter";
import { DuolingoWordmark, NavIcon, TimedBlitzBadgeIcon } from "@/components/icons/DuoIcons";
import { RightRail } from "@/components/layout/RightRail";
import { TopStatsBar } from "@/components/layout/TopStatsBar";
import { useMeQuery } from "@/features/gamification/hooks";
import { useLeaderboardQuery } from "@/features/leaderboard/hooks";
import { useUiStore } from "@/stores/uiStore";

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  icon: "learn" | "sounds" | "leaderboard" | "quests" | "shop" | "profile";
}> = [
  { href: "/learn", label: "Learn", icon: "learn" },
  { href: "/sounds", label: "Sounds", icon: "sounds" },
  { href: "/leaderboard", label: "Leaderboards", icon: "leaderboard" },
  { href: "/quests", label: "Quests", icon: "quests" },
  { href: "/shop", label: "Shop", icon: "shop" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const darkMode = useUiStore((s) => s.darkMode);
  const toggleDarkMode = useUiStore((s) => s.toggleDarkMode);
  const pushToast = useUiStore((s) => s.pushToast);
  const { data: me } = useMeQuery();
  const { data: leaderboard } = useLeaderboardQuery();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen && !mobileMoreOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-more-menu-root="true"]')) return;
      setMoreOpen(false);
      setMobileMoreOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        setMobileMoreOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKey);
    };
  }, [moreOpen, mobileMoreOpen]);

  const initial = me?.display_name ? me.display_name.trim()[0].toUpperCase() : "A";
  const isAvatarEditor = pathname === "/settings/avatar";

  return (
    <div className="min-h-dvh w-full flex flex-col md:flex-row bg-[rgb(var(--color-snow))]">
      {/* Left Navigation Sidebar (Desktop 236-252px / Tablet 80px) */}
      <aside className="hidden md:flex flex-col w-20 min-[1054px]:w-[236px] min-[1280px]:w-[252px] shrink-0 border-r-2 border-[rgb(var(--color-swan))] sticky top-0 z-30 h-screen px-3 min-[1054px]:px-4 py-6">
        <Link
          href="/learn"
          aria-label="Learning path"
          className="mb-6 flex min-h-[30px] items-center justify-center min-[1054px]:justify-start min-[1054px]:px-3.5"
        >
          <DuolingoWordmark className="max-[1053px]:w-full" />
        </Link>

        <nav className="flex flex-col gap-1.5 flex-1">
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
                className={`flex items-center justify-center min-[1054px]:justify-start gap-4 px-3.5 h-[46px] min-[1280px]:h-[48px] rounded-xl border-2 font-extrabold text-[13.5px] min-[1280px]:text-[14px] uppercase tracking-[0.05em] transition-colors ${
                  active
                    ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-macaw))]"
                    : "border-transparent text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                {isProfile ? (
                  me?.avatar_config ? (
                    <span
                      className={`w-7 h-7 rounded-full overflow-hidden border-2 flex items-center justify-center shrink-0 ${
                        active
                          ? "border-[rgb(var(--color-macaw))]"
                          : "border-[rgb(var(--color-swan))]"
                      }`}
                    >
                      <AvatarCharacter config={me.avatar_config} variant="badge" className="w-7 h-7" />
                    </span>
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-full border-2 border-dashed flex items-center justify-center text-xs font-black shrink-0 ${
                        active
                          ? "border-[rgb(var(--color-macaw))] text-[rgb(var(--color-macaw))]"
                          : "border-[rgb(var(--color-hare))] text-[rgb(var(--color-wolf))]"
                      }`}
                    >
                      {initial}
                    </span>
                  )
                ) : (
                  <NavIcon name={item.icon} className="w-7 h-7 shrink-0" />
                )}
                <span className="hidden min-[1054px]:inline">{item.label}</span>
              </Link>
            );
          })}

          {/* MORE item + Duolingo-style two-section dropdown popover */}
          <div
            className="relative"
            data-more-menu-root="true"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setMoreOpen(true);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setMoreOpen(false);
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setMoreOpen(false);
            }}
          >
            <button
              type="button"
              aria-label="More navigation"
              aria-expanded={moreOpen}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) setMoreOpen(true);
              }}
              onPointerDown={(event) => {
                if (event.pointerType === "touch") setMoreOpen((open) => !open);
              }}
              className={`w-full flex items-center justify-center min-[1054px]:justify-start gap-4 px-3.5 h-[46px] min-[1280px]:h-[48px] rounded-xl border-2 font-extrabold text-[13.5px] min-[1280px]:text-[14px] uppercase tracking-[0.05em] transition-colors ${
                pathname === "/settings" || moreOpen
                  ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-macaw))]"
                  : "border-transparent text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))]"
              }`}
            >
              <NavIcon name="settings" className="w-7 h-7 shrink-0" />
              <span className="hidden min-[1054px]:inline">More</span>
            </button>

            {moreOpen && (
              <div className="absolute left-full top-0 z-50 w-[276px] pl-3">
              <div className="overflow-hidden rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] shadow-2xl">
                <div className="border-b-2 border-[rgb(var(--color-swan))]">
                  <Link
                    href="/lesson/practice?mode=timed"
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-4 px-5 py-4 font-extrabold text-[14px] uppercase tracking-[0.06em] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] transition-colors"
                  >
                    <TimedBlitzBadgeIcon className="w-8 h-8 shrink-0" />
                    <span>Timed XP Blitz</span>
                  </Link>
                </div>

                <div className="py-1.5">
                  <Link
                    href="/settings"
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-3 px-5 py-3 font-extrabold text-[14px] uppercase tracking-[0.06em] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] transition-colors"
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
                    className="w-full flex items-center gap-3 px-5 py-3 font-extrabold text-[14px] uppercase tracking-[0.06em] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] transition-colors cursor-pointer text-left"
                  >
                    {darkMode ? (
                      <Sun className="w-4 h-4 text-[#FFC700]" />
                    ) : (
                      <Moon className="w-4 h-4 text-[#CE82FF]" />
                    )}
                    <span>{darkMode ? "Light Theme" : "Dark Theme"}</span>
                  </button>

                  <Link
                    href="/help"
                    onClick={() => setMoreOpen(false)}
                    className="w-full flex items-center gap-3 px-5 py-3 font-extrabold text-[14px] uppercase tracking-[0.06em] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] transition-colors"
                  >
                    <HelpCircle className="w-4 h-4 text-[rgb(var(--color-wolf))]" />
                    <span>Help</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      pushToast("Default learner session active (auth out of scope)", "blue");
                    }}
                    className="w-full flex items-center gap-3 px-5 py-3 font-extrabold text-[14px] uppercase tracking-[0.06em] text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))] hover:text-[rgb(var(--color-black-text))] transition-colors cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
              </div>
            )}
          </div>
        </nav>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile & Tablet Top Stats Bar */}
        <header className="min-[1054px]:hidden sticky top-0 z-30 bg-[rgb(var(--color-snow))] border-b-2 border-[rgb(var(--color-swan))] px-2 sm:px-4 py-2.5">
          <TopStatsBar user={me} showThemeToggle />
        </header>

        <div className="flex-1 w-full flex justify-center">
          <div className="w-full max-w-[1056px] flex flex-col min-[1054px]:flex-row justify-center min-[1054px]:gap-7 min-[1280px]:gap-10 min-[1054px]:px-6">
            <main className={`flex-1 min-w-0 mx-auto w-full ${isAvatarEditor ? "max-w-[820px]" : "max-w-[592px]"}`}>
              {/* Center Content Column */}
              <div className="max-[1053px]:px-4 sm:max-[1053px]:px-6 py-4 min-[1054px]:py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-12">
                {children}
              </div>
            </main>

            {/* Right Rail (Desktop >= 1054px) */}
            <RightRail user={me} leaderboard={leaderboard} />
          </div>
        </div>
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-[calc(4rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] bg-[rgb(var(--color-snow))] border-t-2 border-[rgb(var(--color-swan))] flex items-center justify-around px-2"
      >
        {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[5]].map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              onClick={() => setMobileMoreOpen(false)}
              className={`p-2 rounded-xl border-2 ${
                active
                  ? "bg-[rgb(var(--color-polar))] border-[rgb(var(--color-sky-border))]"
                  : "border-transparent"
              }`}
            >
              {item.icon === "profile" && me?.avatar_config ? (
                <span className="block w-7 h-7 rounded-full overflow-hidden border border-[rgb(var(--color-swan))]">
                  <AvatarCharacter config={me.avatar_config} variant="badge" className="w-7 h-7" />
                </span>
              ) : (
                <NavIcon name={item.icon} className="w-7 h-7" />
              )}
            </Link>
          );
        })}

        <div className="relative" data-more-menu-root="true">
          <button
            type="button"
            aria-label="More navigation"
            aria-expanded={mobileMoreOpen}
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
              <Link
                href="/help"
                onClick={() => setMobileMoreOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
              >
                <HelpCircle className="w-5 h-5 text-[rgb(var(--color-macaw))]" />
                <span>Help FAQ</span>
              </Link>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}
