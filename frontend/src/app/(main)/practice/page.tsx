"use client";

import { useRouter } from "next/navigation";
import { Dumbbell, Mic, Timer, Zap } from "lucide-react";
import React, { useState } from "react";

import { HeartIcon } from "@/components/icons/DuoIcons";
import { Button } from "@/components/ui/Button";
import { useUiStore } from "@/stores/uiStore";
import { useMeQuery } from "@/features/gamification/hooks";
import { speakSpanish } from "@/lib/sound";

const SPANISH_SOUNDS = [
  { char: "a", hint: "ah (casa)", audio: "casa" },
  { char: "e", hint: "eh (café)", audio: "café" },
  { char: "i", hint: "ee (sí)", audio: "sí" },
  { char: "o", hint: "oh (hola)", audio: "hola" },
  { char: "u", hint: "oo (uno)", audio: "uno" },
  { char: "ñ", hint: "ny (mañana)", audio: "mañana" },
  { char: "ll", hint: "y (calle)", audio: "calle" },
  { char: "rr", hint: "trilled r (perro)", audio: "perro" },
  { char: "j", hint: "h (jugo)", audio: "jugo" },
];

export default function PracticeHubPage() {
  const router = useRouter();
  const pronunciationAudio = useUiStore((state) => state.pronunciationAudio);
  const pushToast = useUiStore((state) => state.pushToast);
  const { data: me } = useMeQuery();
  const [heardSet, setHeardSet] = useState<string[]>([]);

  const handlePlaySound = (item: (typeof SPANISH_SOUNDS)[number]) => {
    speakSpanish(item.audio, pronunciationAudio, false, () =>
      pushToast("Pronunciation audio is unavailable on this device.", "blue"),
    );
    setHeardSet((prev) => (prev.includes(item.char) ? prev : [...prev, item.char]));
  };

  return (
    <div className="space-y-8">
      {/* Top Sounds & Practice Hero matching duolingo.com/characters */}
      <div className="text-center space-y-3 pt-2">
        <h1 className="text-2xl sm:text-[28px] font-black text-[rgb(var(--color-black-text))]">
          Let&apos;s learn Spanish sounds!
        </h1>
        <p className="text-sm sm:text-base font-bold text-[rgb(var(--color-wolf))]">
          Train your ear, restore hearts, or beat the 60-second XP Blitz clock.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Button variant="blue" onClick={() => router.push("/lesson/practice")}>
            START +10 XP
          </Button>
          <Button variant="green" onClick={() => router.push("/lesson/practice?mode=timed")}>
            60s BLITZ (+25 XP)
          </Button>
        </div>
      </div>

      {/* Interactive Spanish Sounds Grid */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-[2px] flex-1 bg-[rgb(var(--color-swan))]" />
          <span className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-black-text))]">
            Vowels & Key Sounds
          </span>
          <div className="h-[2px] flex-1 bg-[rgb(var(--color-swan))]" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {SPANISH_SOUNDS.map((item) => {
            const heard = heardSet.includes(item.char);
            return (
              <button
                key={item.char}
                type="button"
                disabled={!pronunciationAudio}
                onClick={() => handlePlaySound(item)}
                className="rounded-2xl border-2 border-b-4 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] hover:bg-[rgb(var(--color-polar))] active:translate-y-0.5 p-3.5 text-center transition-all cursor-pointer"
              >
                <p className="text-xl font-black text-[rgb(var(--color-black-text))]">
                  {item.char}
                </p>
                <p className="text-xs font-bold text-[rgb(var(--color-wolf))] mt-0.5 mb-2.5">
                  {item.hint}
                </p>
                <div className="h-2 w-10 mx-auto rounded-full bg-[rgb(var(--color-swan))] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      heard ? "w-full bg-[rgb(var(--color-macaw))]" : "w-0"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hearts Review & Timed Blitz Cards */}
      <div className="space-y-3">
        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFE4E6] flex items-center justify-center shrink-0">
              <HeartIcon filled className="w-7 h-7" />
            </div>
            <div>
              <h2 className="font-black text-base text-[rgb(var(--color-black-text))]">
                Hearts Practice Review
              </h2>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                5 mixed exercises from unlocked lessons. Restores +1 heart ({me?.hearts ?? 5}/5).
              </p>
            </div>
          </div>
          <Button
            variant="blue"
            onClick={() => router.push("/lesson/practice")}
            className="shrink-0"
          >
            Start Review
          </Button>
        </div>

        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF4CC] flex items-center justify-center shrink-0">
              <Timer className="w-7 h-7 text-[#FF9600]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base text-[rgb(var(--color-black-text))]">
                  Timed XP Blitz
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFC700]/25 text-[#B45309] text-[11px] font-black uppercase">
                  <Zap className="w-3 h-3" /> +25 XP Max
                </span>
              </div>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                Beat the 60-second timer for bonus XP.
              </p>
            </div>
          </div>
          <Button
            variant="green"
            onClick={() => router.push("/lesson/practice?mode=timed")}
            className="shrink-0"
          >
            Start Blitz
          </Button>
        </div>

        <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] text-[#9333EA] flex items-center justify-center shrink-0">
              <div className="relative">
                <Mic className="w-6 h-6" />
                <Dumbbell className="w-3 h-3 absolute -bottom-1 -right-1" />
              </div>
            </div>
            <div>
              <h2 className="font-extrabold text-sm text-[rgb(var(--color-black-text))]">
                Speaking & Pronunciation Studio
              </h2>
              <p className="text-xs font-semibold text-[rgb(var(--color-wolf))]">
                Real-time speech recognition drills planned for a future release.
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))] shrink-0">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}
