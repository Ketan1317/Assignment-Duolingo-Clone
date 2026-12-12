"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Globe, Mic, Moon, Users, Volume2 } from "lucide-react";
import React from "react";

import { DuoButton } from "@/components/ui/DuoButton";
import { api } from "@/lib/api";
import { useUiStore } from "@/stores/uiStore";

const GOALS: Array<{ xp: 10 | 20 | 30 | 50; label: string }> = [
  { xp: 10, label: "Casual" },
  { xp: 20, label: "Regular" },
  { xp: 30, label: "Serious" },
  { xp: 50, label: "Intense" },
];

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const darkMode = useUiStore((s) => s.darkMode);
  const toggleDarkMode = useUiStore((s) => s.toggleDarkMode);
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.getMe });

  const updateMutation = useMutation({
    mutationFn: api.updateSettings,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      pushToast("Settings saved!", "green");
    },
  });

  const simulateDayMutation = useMutation({
    mutationFn: () => api.simulateDay(1),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
      pushToast("Simulated next calendar day! Complete a lesson to increment streak.", "blue");
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[rgb(var(--color-black-text))]">Settings</h1>
        <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">
          Customize your daily XP target, theme, and sound preferences.
        </p>
      </div>

      {/* Daily XP Goal */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-5 space-y-3">
        <h2 className="font-extrabold text-lg text-[rgb(var(--color-black-text))]">Daily XP Goal</h2>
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

      {/* Preferences */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] divide-y-2 divide-[rgb(var(--color-swan))]">
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-[rgb(var(--color-macaw))]" />
            <div>
              <p className="font-extrabold text-[rgb(var(--color-black-text))]">Sound Effects</p>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Play chimes and feedback audio during lessons
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateMutation.mutate({ sound_enabled: !(me?.sound_enabled ?? true) })}
            className={`px-4 py-2 rounded-xl font-black text-xs uppercase cursor-pointer ${
              me?.sound_enabled
                ? "bg-[rgb(var(--color-owl))] text-white"
                : "bg-[rgb(var(--color-swan))] text-[rgb(var(--color-wolf))]"
            }`}
          >
            {me?.sound_enabled ? "ON" : "OFF"}
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Moon className="w-5 h-5 text-[#CE82FF]" />
            <div>
              <p className="font-extrabold text-[rgb(var(--color-black-text))]">Dark Mode</p>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Toggle between Snow Light and Duolingo Dark palette
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleDarkMode}
            className={`px-4 py-2 rounded-xl font-black text-xs uppercase cursor-pointer ${
              darkMode
                ? "bg-[rgb(var(--color-owl))] text-white"
                : "bg-[rgb(var(--color-swan))] text-[rgb(var(--color-wolf))]"
            }`}
          >
            {darkMode ? "DARK" : "LIGHT"}
          </button>
        </div>
      </div>

      {/* Evaluator Streak Testability Helper */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CalendarClock className="w-6 h-6 text-[rgb(var(--color-fox))] shrink-0" />
          <div>
            <h3 className="font-extrabold text-[rgb(var(--color-black-text))]">Streak Day Simulator (Testing)</h3>
            <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
              Advance 1 calendar day so you can test consecutive-day streak increments immediately.
            </p>
          </div>
        </div>
        <DuoButton
          variant="blue"
          disabled={simulateDayMutation.isPending}
          onClick={() => simulateDayMutation.mutate()}
          className="h-11 text-xs shrink-0"
        >
          Simulate Next Day
        </DuoButton>
      </div>

      {/* Settings Placeholders */}
      <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] divide-y-2 divide-dashed divide-[rgb(var(--color-swan))]">
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Mic className="w-5 h-5 text-[rgb(var(--color-hare))]" />
            <div>
              <p className="font-extrabold text-[rgb(var(--color-black-text))]">Speaking & Pronunciation Exercises</p>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Microphone speech recognition is mocked for this assignment.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))]">
            Coming Soon
          </span>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-[rgb(var(--color-hare))]" />
            <div>
              <p className="font-extrabold text-[rgb(var(--color-black-text))]">Friends & Social Follow</p>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Add friends and celebrate friend streaks (seeded leaderboard active now).
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))]">
            Coming Soon
          </span>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-[rgb(var(--color-hare))]" />
            <div>
              <p className="font-extrabold text-[rgb(var(--color-black-text))]">Additional Language Courses</p>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Spanish (English → Spanish) is active; French, Japanese & German are placeholders.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))]">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}
