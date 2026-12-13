"use client";

import { CalendarClock, ChevronDown, HelpCircle, Mic, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DuoButton } from "@/components/ui/DuoButton";
import {
  useMeQuery,
  useShiftDevClockMutation,
  useUpdateSettingsMutation,
} from "@/features/gamification/hooks";
import { useUiStore } from "@/stores/uiStore";

export type DailyGoalOption = { xp: 10 | 20 | 30 | 50; label: string };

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

export function SettingsPreferences({ goals }: { goals: DailyGoalOption[] }) {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);
  const pronunciationAudio = useUiStore((state) => state.pronunciationAudio);
  const setPronunciationAudio = useUiStore((state) => state.setPronunciationAudio);
  const pushToast = useUiStore((state) => state.pushToast);
  const { data: me } = useMeQuery();
  const [darkSelectOpen, setDarkSelectOpen] = useState(false);

  const updateMutation = useUpdateSettingsMutation(() => {
    pushToast("Preferences saved!", "green");
  });
  const simulateDayMutation = useShiftDevClockMutation(() => {
    pushToast("Simulated next calendar day! Complete a lesson to increment streak.", "blue");
  });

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
              Pronunciation audio
            </span>
            <SkySwitch
              checked={pronunciationAudio}
              label="Pronunciation audio"
              onToggle={() => setPronunciationAudio(!pronunciationAudio)}
            />
          </div>
          <div className="py-4 flex items-center justify-between gap-4">
            <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
              Animations
            </span>
            <SkySwitch
              checked={me?.animations_enabled ?? true}
              label="Animations"
              disabled={updateMutation.isPending}
              onToggle={() =>
                updateMutation.mutate({ animations_enabled: !(me?.animations_enabled ?? true) })
              }
            />
          </div>
          <div className="py-4 flex items-center justify-between gap-4">
            <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
              Motivational messages
            </span>
            <SkySwitch
              checked={me?.motivational_messages_enabled ?? true}
              label="Motivational messages"
              disabled={updateMutation.isPending}
              onToggle={() =>
                updateMutation.mutate({
                  motivational_messages_enabled: !(me?.motivational_messages_enabled ?? true),
                })
              }
            />
          </div>
          <div className="py-4 flex items-center justify-between gap-4">
            <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
              Listening exercises
            </span>
            <SkySwitch
              checked={me?.listening_exercises_enabled ?? true}
              label="Listening exercises"
              disabled={updateMutation.isPending}
              onToggle={() =>
                updateMutation.mutate({
                  listening_exercises_enabled: !(me?.listening_exercises_enabled ?? true),
                })
              }
            />
          </div>
        </div>
      </section>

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
              onClick={() => setDarkSelectOpen((open) => !open)}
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
                ).map((option) => {
                  const selected = theme === option.value;
                  return (
                    <button
                      key={option.label}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        setTheme(option.value);
                        setDarkSelectOpen(false);
                      }}
                      className={`w-full px-4 py-3 text-left text-[14px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                        selected
                          ? "bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-macaw))]"
                          : "text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-[16px] font-extrabold text-[rgb(var(--color-wolf))] border-b-2 border-[rgb(var(--color-swan))] pb-2.5">
          Daily goal
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {goals.map((goal) => {
            const active = me?.daily_xp_goal === goal.xp;
            return (
              <button
                key={goal.xp}
                type="button"
                disabled={updateMutation.isPending}
                onClick={() => updateMutation.mutate({ daily_xp_goal: goal.xp })}
                className={`p-3 rounded-xl border-2 border-b-4 text-left cursor-pointer transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
                    : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))]"
                }`}
              >
                <p className="font-black text-base">{goal.xp} XP</p>
                <p className="text-xs font-bold opacity-80">{goal.label}</p>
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
