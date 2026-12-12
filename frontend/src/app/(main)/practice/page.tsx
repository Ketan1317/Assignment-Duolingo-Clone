"use client";

import { useRouter } from "next/navigation";
import { Dumbbell, Mic, Timer, Zap } from "lucide-react";
import React from "react";

import { DuoMascot, HeartIcon } from "@/components/icons/DuoIcons";
import { DuoButton } from "@/components/ui/DuoButton";
import { useMeQuery } from "@/features/gamification/hooks";

export default function PracticeHubPage() {
  const router = useRouter();
  const { data: me } = useMeQuery();

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border-2 border-[rgb(var(--color-swan))] bg-gradient-to-r from-[#1CB0F6] to-[#1899D6] text-white p-6 flex items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-white/20 text-[11px] font-black uppercase tracking-wider mb-2">
            Practice Hub
          </span>
          <h1 className="text-2xl font-black leading-tight">Sharpen your Spanish</h1>
          <p className="text-sm font-bold opacity-90 mt-1">
            Review unlocked skills, earn hearts back, or beat the 60-second XP Blitz clock.
          </p>
        </div>
        <DuoMascot mood="happy" size={88} className="hidden sm:block shrink-0" />
      </div>

      {/* Hearts Refill Practice */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FFE4E6] flex items-center justify-center shrink-0">
            <HeartIcon filled className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-black text-lg text-[rgb(var(--color-black-text))]">
              Hearts Practice Review
            </h2>
            <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
              5 mixed exercises from your unlocked lessons. Restores +1 heart ({me?.hearts ?? 5}/5)
              and awards +10 XP.
            </p>
          </div>
        </div>
        <DuoButton
          variant="blue"
          onClick={() => router.push("/lesson/practice")}
          className="shrink-0"
        >
          Start Review
        </DuoButton>
      </div>

      {/* Timed XP Blitz */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF4CC] flex items-center justify-center shrink-0">
            <Timer className="w-8 h-8 text-[#FF9600]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-lg text-[rgb(var(--color-black-text))]">
                Timed XP Blitz
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFC700]/25 text-[#B45309] text-[11px] font-black uppercase">
                <Zap className="w-3 h-3" /> +25 XP Max
              </span>
            </div>
            <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
              Finish 5 exercises within 60 seconds to earn +20 XP plus a +5 perfect bonus.
            </p>
          </div>
        </div>
        <DuoButton
          variant="green"
          onClick={() => router.push("/lesson/practice?mode=timed")}
          className="shrink-0"
        >
          Start Blitz
        </DuoButton>
      </div>

      {/* Speaking Placeholder */}
      <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F3E8FF] text-[#9333EA] flex items-center justify-center shrink-0">
            <div className="relative">
              <Mic className="w-7 h-7" />
              <Dumbbell className="w-3.5 h-3.5 absolute -bottom-1 -right-1" />
            </div>
          </div>
          <div>
            <h2 className="font-extrabold text-[rgb(var(--color-black-text))]">
              Speaking & Pronunciation Studio
            </h2>
            <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
              Real-time speech recognition drills are planned for a future release.
            </p>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))] shrink-0">
          Coming Soon
        </span>
      </div>
    </div>
  );
}
