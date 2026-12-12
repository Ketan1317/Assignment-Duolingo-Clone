"use client";

import { CalendarClock, ChevronDown, Globe, HelpCircle, Mic, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useState } from "react";

import { DuoButton } from "@/components/ui/DuoButton";
import {
  useMeQuery,
  useShiftDevClockMutation,
  useUpdateSettingsMutation,
} from "@/features/gamification/hooks";
import { useUiStore } from "@/stores/uiStore";

const GOALS: Array<{ xp: 10 | 20 | 30 | 50; label: string }> = [
  { xp: 10, label: "Casual" },
  { xp: 20, label: "Regular" },
  { xp: 30, label: "Serious" },
  { xp: 50, label: "Intense" },
];

function SkySwitch({
  checked,
  label,
  disabled = false,
  onToggle,
}: {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-12 shrink-0 items-center rounded-full border-2 transition-colors duration-200 cursor-pointer disabled:opacity-60 ${
        checked
          ? "bg-[rgb(var(--color-macaw))] border-[rgb(var(--color-macaw))]"
          : "bg-[rgb(var(--color-swan))] border-[rgb(var(--color-locked-lip))]"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function SettingsContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "preferences";

  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: me } = useMeQuery();
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [motivationalEnabled, setMotivationalEnabled] = useState(true);
  const [listeningEnabled, setListeningEnabled] = useState(true);
  const [darkSelectOpen, setDarkSelectOpen] = useState(false);

  const updateMutation = useUpdateSettingsMutation(() => {
    pushToast("Preferences saved!", "green");
  });

  const simulateDayMutation = useShiftDevClockMutation(() => {
    pushToast("Simulated next calendar day! Complete a lesson to increment streak.", "blue");
  });

  const renderPlaceholderPanel = (title: string, description: string, note: string) => (
    <div className="space-y-6">
      <h1 className="text-[22px] font-black text-[rgb(var(--color-black-text))]">{title}</h1>
      <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] p-6 space-y-3">
        <span className="inline-block px-3 py-1 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))]">
          Coming Soon
        </span>
        <p className="font-bold text-[15px] text-[rgb(var(--color-black-text))]">{description}</p>
        <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">{note}</p>
      </div>
      <Link
        href="/settings?tab=preferences"
        className="inline-block text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
      >
        ← Back to Preferences
      </Link>
    </div>
  );

  if (activeTab === "notifications") {
    return renderPlaceholderPanel(
      "Notifications",
      "Daily reminder emails and streak alerts are placeholders for this assignment.",
      "Streak tracking and Daily XP goals update automatically inside the app.",
    );
  }

  if (activeTab === "courses") {
    return (
      <div className="space-y-6">
        <h1 className="text-[22px] font-black text-[rgb(var(--color-black-text))]">Courses</h1>
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] divide-y-2 divide-[rgb(var(--color-swan))]">
          <div className="p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-[rgb(var(--color-owl))]" />
              <div>
                <p className="font-extrabold text-[rgb(var(--color-black-text))]">
                  Spanish (for English speakers)
                </p>
                <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                  Active course • Units 1–3 available
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-xl bg-[rgb(var(--color-iguana))] border border-[rgb(var(--color-sky-border))] text-xs font-black uppercase text-[rgb(var(--color-macaw))]">
              Active
            </span>
          </div>
          <div className="p-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-extrabold text-[rgb(var(--color-black-text))]">
                French, Japanese & German
              </p>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Additional language courses are scoped as Coming Soon placeholders.
              </p>
            </div>
            <span className="px-3 py-1 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))]">
              Coming Soon
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "schools" || activeTab === "social" || activeTab === "privacy") {
    const titles: Record<string, string> = {
      schools: "Duolingo for Schools",
      social: "Social accounts",
      privacy: "Privacy settings",
    };
    return renderPlaceholderPanel(
      titles[activeTab] ?? "Settings",
      `${titles[activeTab]} is scoped as a placeholder in this build.`,
      "Use the single seeded learner session to explore lessons, XP, streaks, and leaderboards.",
    );
  }

  if (activeTab === "profile") {
    return (
      <div className="space-y-6">
        <h1 className="text-[22px] font-black text-[rgb(var(--color-black-text))]">Profile</h1>
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-5 space-y-2">
          <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">Display Name</p>
          <p className="font-black text-base text-[rgb(var(--color-black-text))]">
            {me?.display_name ?? "Alex Learner"} (@{me?.username ?? "learner"})
          </p>
          <p className="text-xs font-semibold text-[rgb(var(--color-wolf))] pt-1">
            Authentication & profile editing endpoints are mocked for this assignment.
          </p>
        </div>

        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-black text-base text-[rgb(var(--color-black-text))]">Avatar</p>
            <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
              Customize your skin tone, hair, expression, glasses, headwear, clothing, and background.
            </p>
          </div>
          <Link
            href="/settings/avatar"
            className="shrink-0 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border-2 border-b-4 border-[rgb(var(--color-macaw-shadow))] bg-[rgb(var(--color-macaw))] text-white font-black text-xs uppercase tracking-wider hover:brightness-105 active:translate-y-[1px]"
          >
            Edit Avatar
          </Link>
        </div>

        {/* Daily XP Goal */}
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-5 space-y-3">
          <h2 className="font-extrabold text-base text-[rgb(var(--color-black-text))]">
            Daily XP Goal
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {GOALS.map((g) => {
              const active = me?.daily_xp_goal === g.xp;
              return (
                <button
                  key={g.xp}
                  type="button"
                  onClick={() => updateMutation.mutate({ daily_xp_goal: g.xp })}
                  className={`p-3 rounded-xl border-2 border-b-4 text-left cursor-pointer transition-all ${
                    active
                      ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
                      : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))]"
                  }`}
                >
                  <p className="font-black text-base">{g.xp} XP</p>
                  <p className="text-xs font-bold opacity-80">{g.label}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Default: Preferences (matching duolingo.com/settings/account screenshot)
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[24px] font-black text-[rgb(var(--color-black-text))]">Preferences</h1>
        <Link
          href="/help"
          className="min-[1054px]:hidden inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Help Center</span>
        </Link>
      </div>

      {/* Lesson experience section */}
      <section>
        <h2 className="text-[16px] font-extrabold text-[rgb(var(--color-wolf))] border-b-2 border-[rgb(var(--color-swan))] pb-2.5 mb-2">
          Lesson experience
        </h2>

        <div className="divide-y divide-[rgb(var(--color-swan))]/60">
          <div className="py-4 flex items-center justify-between gap-4">
            <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
              Sound effects
            </span>
            <SkySwitch
              checked={me?.sound_enabled ?? true}
              label="Sound effects"
              disabled={updateMutation.isPending}
              onToggle={() =>
                updateMutation.mutate({ sound_enabled: !(me?.sound_enabled ?? true) })
              }
            />
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
              Animations
            </span>
            <SkySwitch
              checked={animationsEnabled}
              label="Animations"
              onToggle={() => {
                setAnimationsEnabled((v) => !v);
                pushToast("Animations preference updated.", "blue");
              }}
            />
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
              Motivational messages
            </span>
            <SkySwitch
              checked={motivationalEnabled}
              label="Motivational messages"
              onToggle={() => {
                setMotivationalEnabled((v) => !v);
                pushToast("Motivational messages preference updated.", "blue");
              }}
            />
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
              Listening exercises
            </span>
            <SkySwitch
              checked={listeningEnabled}
              label="Listening exercises"
              onToggle={() => {
                setListeningEnabled((v) => !v);
                pushToast("Listening exercises preference updated.", "blue");
              }}
            />
          </div>
        </div>
      </section>

      {/* Appearance section */}
      <section className="space-y-4">
        <h2 className="text-[16px] font-extrabold text-[rgb(var(--color-wolf))] border-b-2 border-[rgb(var(--color-swan))] pb-2.5">
          Appearance
        </h2>

        <div>
          <span
            id="dark-mode-label"
            className="block text-[14px] font-extrabold text-[rgb(var(--color-black-text))] mb-2"
          >
            Dark mode
          </span>
          <div className="relative">
            <button
              type="button"
              aria-labelledby="dark-mode-label"
              aria-haspopup="listbox"
              aria-expanded={darkSelectOpen}
              onClick={() => setDarkSelectOpen((v) => !v)}
              className="w-full rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] px-4 h-12 flex items-center justify-between text-[14px] font-extrabold uppercase tracking-wider text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] focus:outline-none focus:border-[rgb(var(--color-macaw))] cursor-pointer transition-colors"
            >
              <span>{theme}</span>
              <ChevronDown
                className={`w-5 h-5 text-[rgb(var(--color-wolf))] transition-transform ${
                  darkSelectOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {darkSelectOpen && (
              <div
                role="listbox"
                aria-labelledby="dark-mode-label"
                className="absolute left-0 right-0 top-full mt-2 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] shadow-xl z-20 overflow-hidden"
              >
                {(
                  [
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                    { value: "system", label: "System" },
                  ] as const
                ).map((opt) => {
                  const selected = theme === opt.value;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setTheme(opt.value);
                        setDarkSelectOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left text-[14px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                        selected
                          ? "bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-macaw))]"
                          : "text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Daily XP Goal section */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-extrabold text-[rgb(var(--color-wolf))] border-b-2 border-[rgb(var(--color-swan))] pb-2.5">
          Daily goal
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {GOALS.map((g) => {
            const active = me?.daily_xp_goal === g.xp;
            return (
              <button
                key={g.xp}
                type="button"
                onClick={() => updateMutation.mutate({ daily_xp_goal: g.xp })}
                className={`p-3 rounded-xl border-2 border-b-4 text-left cursor-pointer transition-all ${
                  active
                    ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
                    : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                <p className="font-black text-base">{g.xp} XP</p>
                <p className="text-xs font-bold opacity-80">{g.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {process.env.NODE_ENV === "development" && (
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CalendarClock className="w-5 h-5 text-[rgb(var(--color-fox))] shrink-0" />
            <div>
              <h3 className="font-extrabold text-sm text-[rgb(var(--color-black-text))]">
                Streak Day Simulator (Testing)
              </h3>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Advance 1 calendar day to test consecutive-day streak increments.
              </p>
            </div>
          </div>
          <DuoButton
            variant="blue"
            disabled={simulateDayMutation.isPending}
            onClick={() => simulateDayMutation.mutate({})}
            className="h-10 text-xs shrink-0"
          >
            Simulate Next Day
          </DuoButton>
        </div>
      )}

      {/* Scoped Placeholders */}
      <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] divide-y-2 divide-dashed divide-[rgb(var(--color-swan))]">
        <div className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Mic className="w-4 h-4 text-[rgb(var(--color-owl))]" />
            <span className="text-sm font-extrabold text-[rgb(var(--color-black-text))]">
              Speaking exercises (Deepgram STT)
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[rgb(var(--color-iguana))] border border-[rgb(var(--color-sky-border))] text-[11px] font-black uppercase text-[rgb(var(--color-macaw))]">
            Active
          </span>
        </div>
        <div className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Users className="w-4 h-4 text-[rgb(var(--color-hare))]" />
            <span className="text-sm font-extrabold text-[rgb(var(--color-black-text))]">
              Friends & social sync
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[rgb(var(--color-swan))] text-[11px] font-black uppercase text-[rgb(var(--color-wolf))]">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={<div className="h-64 rounded-2xl bg-[rgb(var(--color-swan))] animate-pulse" />}
    >
      <SettingsContent />
    </Suspense>
  );
}
