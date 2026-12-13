"use client";

import { PronunciationButtons } from "@/components/lesson/PronunciationButtons";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Coffee,
  Cookie,
  DoorOpen,
  Droplets,
  GlassWater,
  Hand,
  Hash,
  Heart,
  MapPin,
  MessageCircle,
  Milk,
  Moon,
  Plane,
  Receipt,
  Snowflake,
  Sparkles,
  Store,
  Sun,
  Ticket,
  Trees,
  User,
  Utensils,
  Wind,
  Clock,
} from "lucide-react";
import React, { useEffect } from "react";

import { CompanionCharacter } from "@/components/icons/DuoIcons";
import { playTilePop } from "@/lib/sound";
import type { AnswerPayload, Exercise } from "@/features/lesson/types";

const ICON_MAP: Record<
  string,
  { Icon: React.ComponentType<{ className?: string }>; bg: string; fg: string }
> = {
  wave: { Icon: Hand, bg: "#FEF3C7", fg: "#D97706" },
  door: { Icon: DoorOpen, bg: "#E0E7FF", fg: "#4F46E5" },
  droplet: { Icon: Droplets, bg: "#DBEAFE", fg: "#0284C7" },
  bread: { Icon: Cookie, bg: "#FFEDD5", fg: "#C2410C" },
  heart: { Icon: Heart, bg: "#FFE4E6", fg: "#E11D48" },
  chat: { Icon: MessageCircle, bg: "#DCFCE7", fg: "#16A34A" },
  coffee: { Icon: Coffee, bg: "#F3E8FF", fg: "#7E22CE" },
  milk: { Icon: Milk, bg: "#E0F2FE", fg: "#0369A1" },
  receipt: { Icon: Receipt, bg: "#FEF9C3", fg: "#A16207" },
  table: { Icon: Utensils, bg: "#FCE7F3", fg: "#BE185D" },
  glass: { Icon: GlassWater, bg: "#DBEAFE", fg: "#2563EB" },
  book: { Icon: BookOpen, bg: "#EDE9FE", fg: "#6D28D9" },
  user: { Icon: User, bg: "#E0F2FE", fg: "#0284C7" },
  sparkles: { Icon: Sparkles, bg: "#FEF3C7", fg: "#D97706" },
  moon: { Icon: Moon, bg: "#E0E7FF", fg: "#4338CA" },
  utensils: { Icon: Utensils, bg: "#FFEDD5", fg: "#EA580C" },
  snowflake: { Icon: Snowflake, bg: "#E0F2FE", fg: "#0284C7" },
  hash: { Icon: Hash, bg: "#DCFCE7", fg: "#15803D" },
  calendar: { Icon: Calendar, bg: "#FCE7F3", fg: "#DB2777" },
  sun: { Icon: Sun, bg: "#FEF3C7", fg: "#D97706" },
  store: { Icon: Store, bg: "#FFEDD5", fg: "#C2410C" },
  tree: { Icon: Trees, bg: "#DCFCE7", fg: "#15803D" },
  building: { Icon: Building2, bg: "#E2E8F0", fg: "#475569" },
  "arrow-left": { Icon: ArrowLeft, bg: "#E0F2FE", fg: "#0284C7" },
  "arrow-right": { Icon: ArrowRight, bg: "#DCFCE7", fg: "#16A34A" },
  "arrow-up": { Icon: ArrowUp, bg: "#FEF3C7", fg: "#D97706" },
  map: { Icon: MapPin, bg: "#FFE4E6", fg: "#E11D48" },
  ticket: { Icon: Ticket, bg: "#EDE9FE", fg: "#7C3AED" },
  bag: { Icon: Briefcase, bg: "#FFEDD5", fg: "#EA580C" },
  plane: { Icon: Plane, bg: "#DBEAFE", fg: "#2563EB" },
  wind: { Icon: Wind, bg: "#E0F2FE", fg: "#0891B2" },
  clock: { Icon: Clock, bg: "#FEF3C7", fg: "#B45309" },
};

export function MultipleChoiceExercise({
  exercise,
  listening = false,
  value,
  onChange,
  disabled,
  soundEnabled,
  feedbackStatus = null,
  isPreviousMistake = false,
}: {
  exercise: Exercise;
  listening?: boolean;
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  disabled: boolean;
  soundEnabled: boolean;
  feedbackStatus?: "correct" | "incorrect" | null;
  isPreviousMistake?: boolean;
}) {
  const selectedId = value && "option_id" in value ? value.option_id : null;
  const hasIcons = exercise.options.some((o) => Boolean(o.icon_hint && ICON_MAP[o.icon_hint]));

  useEffect(() => {
    if (disabled) return;
    const handleKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < exercise.options.length && !e.metaKey && !e.ctrlKey && !e.altKey) {
        playTilePop(soundEnabled);
        onChange({ type: "multiple_choice", option_id: exercise.options[idx].id });
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [disabled, exercise.options, onChange, soundEnabled]);

  return (
    <div className="space-y-6">
      {listening ? (
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] px-5 py-6">
          <h1 className="mb-4 text-2xl font-black">{exercise.prompt_instruction}</h1>
          {exercise.prompt_audio_text ? (
            <PronunciationButtons
              text={exercise.prompt_audio_text}
              showLabels
              requiredForListening
            />
          ) : (
            <p role="status" className="text-sm font-bold">
              This prompt has no audio.
            </p>
          )}
        </div>
      ) : (
        <div>
          {exercise.order_index === 1 && !isPreviousMistake && (
            <div className="inline-flex items-center gap-1.5 mb-2">
              <span className="w-6 h-6 rounded-full bg-[#CE82FF] text-white flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-[#CE82FF]">
                New Word
              </span>
            </div>
          )}
          <h1 className="text-[24px] sm:text-[26px] font-black text-[rgb(var(--color-black-text))] leading-tight mb-4">
            {exercise.prompt_instruction}
          </h1>
          <div className="flex items-center gap-3.5 mb-2">
            <CompanionCharacter variant="zari" size={64} className="shrink-0" />
            <div className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]">
              {exercise.prompt_audio_text && (
                <PronunciationButtons text={exercise.prompt_audio_text} />
              )}
              <span className="text-[17px] font-extrabold text-[rgb(var(--color-black-text))] decoration-dotted underline underline-offset-4 decoration-[rgb(var(--color-hare))]">
                {exercise.prompt_text}
              </span>
            </div>
          </div>
        </div>
      )}

      <div
        className={
          listening
            ? "grid grid-cols-2 gap-3"
            : hasIcons
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              : "grid grid-cols-1 gap-3"
        }
      >
        {exercise.options.map((opt, idx) => {
          const isSelected = selectedId === opt.id;
          const visual = opt.icon_hint ? ICON_MAP[opt.icon_hint] : undefined;
          const cardStateClass = isSelected
            ? feedbackStatus === "correct"
              ? "bg-[rgb(var(--color-sea-sponge))] border-[rgb(var(--color-owl))] text-[rgb(var(--color-tree-frog))]"
              : feedbackStatus === "incorrect"
                ? "bg-[rgb(var(--color-walking-fish))] border-[rgb(var(--color-cardinal))] text-[rgb(var(--color-fire-ant))]"
                : "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
            : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))]";

          const keycapClass = isSelected
            ? feedbackStatus === "correct"
              ? "border-[rgb(var(--color-owl))] text-[rgb(var(--color-tree-frog))]"
              : feedbackStatus === "incorrect"
                ? "border-[rgb(var(--color-cardinal))] text-[rgb(var(--color-fire-ant))]"
                : "border-[rgb(var(--color-sky-border))] text-[rgb(var(--color-whale))]"
            : "border-[rgb(var(--color-swan))] text-[rgb(var(--color-hare))]";

          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                playTilePop(soundEnabled);
                onChange({ type: "multiple_choice", option_id: opt.id });
              }}
              className={`relative flex ${
                hasIcons ? "lg:flex-col lg:justify-end lg:min-h-44" : ""
              } items-center gap-3.5 px-4 py-3.5 rounded-2xl border-2 border-b-4 text-left transition-all cursor-pointer disabled:cursor-default ${cardStateClass}`}
            >
              <span
                className={`${
                  hasIcons ? "lg:absolute lg:top-2 lg:right-2" : ""
                } w-7 h-7 rounded-lg border-2 flex items-center justify-center text-xs font-black shrink-0 ${keycapClass}`}
              >
                {idx + 1}
              </span>
              {visual && (
                <span
                  className="w-10 h-10 lg:w-20 lg:h-20 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: visual.bg, color: visual.fg }}
                >
                  <visual.Icon className="w-5 h-5 lg:w-11 lg:h-11" />
                </span>
              )}
              <span
                className={`text-[16px] font-bold ${hasIcons ? "" : "flex-1 text-center pr-7"}`}
              >
                {opt.text}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
