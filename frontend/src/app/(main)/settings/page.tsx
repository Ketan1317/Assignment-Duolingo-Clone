"use client";

import { Globe } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense } from "react";

import {
  SettingsPreferences,
  type DailyGoalOption,
} from "@/components/settings/SettingsPreferences";
import { useMeQuery, useUpdateSettingsMutation } from "@/features/gamification/hooks";
import { useUiStore } from "@/stores/uiStore";

const GOALS: DailyGoalOption[] = [
  { xp: 10, label: "Casual" },
  { xp: 20, label: "Regular" },
  { xp: 30, label: "Serious" },
  { xp: 50, label: "Intense" },
];

function SettingsContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "preferences";

  const pushToast = useUiStore((s) => s.pushToast);

  const { data: me } = useMeQuery();

  const updateMutation = useUpdateSettingsMutation(() => {
    pushToast("Preferences saved!", "green");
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
              Customize your skin tone, hair, expression, glasses, headwear, clothing, and
              background.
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
  return <SettingsPreferences goals={GOALS} />;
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
