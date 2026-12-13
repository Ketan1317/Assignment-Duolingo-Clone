"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Volume2 } from "lucide-react";
import React from "react";

import { CompanionCharacter, MascotWithConfetti } from "@/components/icons/DuoIcons";
import { MascotLoader } from "@/components/ui/MascotLoader";
import { LoadError } from "@/components/ui/LoadError";
import { useUiStore } from "@/stores/uiStore";
import { useLearningPathQuery } from "@/features/path/hooks";
import { speakSpanish } from "@/lib/sound";

const UNIT_KEY_PHRASES: Record<number, Array<{ es: string; en: string }>> = {
  1: [
    { es: "Hola, buenos días", en: "Hello, good morning" },
    { es: "Por favor y muchas gracias", en: "Please and thank you very much" },
    { es: "Un café con leche, por favor", en: "A coffee with milk, please" },
    { es: "La cuenta, por favor", en: "The check, please" },
  ],
  2: [
    { es: "Mi hermana vive en Madrid", en: "My sister lives in Madrid" },
    { es: "Tengo dos hermanos", en: "I have two brothers" },
    { es: "Hoy es lunes", en: "Today is Monday" },
    { es: "Me levanto a las siete", en: "I wake up at seven" },
  ],
  3: [
    { es: "¿Dónde está el museo?", en: "Where is the museum?" },
    { es: "Gira a la derecha en la esquina", en: "Turn right at the corner" },
    { es: "El tren sale a las ocho", en: "The train leaves at eight" },
    { es: "Hoy hace mucho sol", en: "Today it is very sunny" },
  ],
};

export default function GuidebookPage() {
  const params = useParams<{ unitId: string }>();
  const unitOrder = Number(params.unitId);
  const { data: path, isLoading, isError, refetch } = useLearningPathQuery();
  const pronunciationAudio = useUiStore((state) => state.pronunciationAudio);
  const pushToast = useUiStore((state) => state.pushToast);

  if (isError) return <LoadError label="the guidebook" retry={() => void refetch()} />;

  if (isLoading || !path) {
    return <MascotLoader label="Loading the guidebook…" />;
  }

  const unit = path.units.find((u) => u.order_index === unitOrder);
  if (!unit) return <p role="status">Chapter not found.</p>;

  const keyPhrases = UNIT_KEY_PHRASES[unit.order_index] ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/learn"
        className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[rgb(var(--color-wolf))] hover:text-[rgb(var(--color-black-text))]"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={3} />
        <span>Back</span>
      </Link>

      {/* Hero Header matching Duolingo Guidebook */}
      <div className="flex flex-col sm:flex-row items-center gap-6 py-4 border-b-2 border-[rgb(var(--color-swan))]">
        <div className="flex flex-col items-center shrink-0">
          {unit.order_index === 1 ? (
            <MascotWithConfetti size={118} className="relative z-10" />
          ) : (
            <CompanionCharacter
              variant={unit.order_index === 2 ? "lily" : "oscar"}
              size={112}
              className="relative z-10"
            />
          )}
          <div className="w-24 h-4 -mt-3 rounded-full bg-[rgb(var(--color-swan))] border-b-4 border-[rgb(var(--color-locked-lip))]" />
        </div>

        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-[26px] font-black text-[rgb(var(--color-black-text))]">
            Level {unit.level}, Chapter {unit.chapter} Guidebook
          </h1>
          <p className="text-base font-bold text-[rgb(var(--color-wolf))] mt-1">{unit.subtitle}</p>
        </div>
      </div>

      {/* Key Phrases */}
      {keyPhrases.length > 0 && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] mb-1">
              Key Phrases
            </p>
            <h2 className="text-xl font-black text-[rgb(var(--color-black-text))]">
              {unit.subtitle}
            </h2>
          </div>

          <div className="space-y-3">
            {keyPhrases.map((phrase) => (
              <button
                key={phrase.es}
                type="button"
                disabled={!pronunciationAudio}
                onClick={() =>
                  speakSpanish(phrase.es, pronunciationAudio, false, () =>
                    pushToast("Pronunciation audio is unavailable on this device.", "blue"),
                  )
                }
                className="w-full text-left rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] hover:bg-[rgb(var(--color-polar))] px-5 py-4 flex items-center gap-4 transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-xl bg-[rgb(var(--color-macaw))] text-white flex items-center justify-center shrink-0">
                  <Volume2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-extrabold text-[16px] text-[rgb(var(--color-black-text))] underline decoration-dotted decoration-[rgb(var(--color-hare))] underline-offset-4">
                    {phrase.es}
                  </p>
                  <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mt-0.5">
                    {phrase.en}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Grammar Tips per Skill */}
      <div className="space-y-3 pt-2">
        <p className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))]">
          Grammar & Tips
        </p>
        {unit.skills.map((skill) => (
          <div
            key={skill.id}
            className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-5"
          >
            <h3 className="font-black text-base text-[rgb(var(--color-black-text))] mb-1">
              {skill.title}
            </h3>
            <p className="text-sm font-semibold text-[rgb(var(--color-eel))] leading-relaxed">
              {skill.guidebook_tip ?? "Practice key phrases and grammar patterns in context."}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
