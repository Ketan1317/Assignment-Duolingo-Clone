"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import {
  GemIcon,
  HeartIcon,
  RainbowHeartIcon,
  ShopPowerUpTimerIcon,
  StreakFreezeIcon,
} from "@/components/icons/DuoIcons";
import { useMeQuery, useRefillHeartsMutation } from "@/features/gamification/hooks";
import { useUiStore } from "@/stores/uiStore";

export default function ShopPage() {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: me } = useMeQuery();
  const refillMutation = useRefillHeartsMutation(() => {
    pushToast("Refilled to 5 hearts!", "green");
  });

  const heartsFull = (me?.hearts ?? 5) >= (me?.max_hearts ?? 5);

  const handleGemRefill = () => {
    refillMutation.mutate("gems");
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2A4A] via-[#271F6A] to-[#58167D] p-4 text-white space-y-4 shadow-lg sm:p-6">
        <div className="flex justify-end">
          <span className="inline-block -skew-x-6 px-3 py-0.5 rounded-md bg-gradient-to-r from-[#58CC02] via-[#1CB0F6] to-[#CE82FF] text-white text-xs font-black uppercase tracking-wider">
            SUPER
          </span>
        </div>

        <div className="flex items-center gap-4">
          <ArtworkIcon name="super-mascot" className="h-auto w-14 shrink-0 sm:w-20" />
          <h1 className="text-xl sm:text-2xl font-black leading-snug">
            Get started with a 1 month free trial on Super
          </h1>
        </div>

        <button
          type="button"
          onClick={() => pushToast("Super Duolingo purchases are mocked (Coming Soon).", "blue")}
          className="duo-btn-3d w-full h-12 bg-white text-[#1E293B] border-b-4 border-white/60 hover:brightness-95 text-sm"
        >
          START MY FREE MONTH
        </button>
      </div>

      <section className="rounded-2xl bg-gradient-to-br from-[#0F2A4A] via-[#271F6A] to-[#58167D] p-4 text-white shadow-lg sm:p-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="min-w-36 flex-1">
            <h2 className="text-xl leading-tight font-black">Super Family Plan</h2>
            <p className="mt-1 text-sm font-semibold text-white/85">
              Share a plan with family and friends.
            </p>
          </div>
          <ArtworkIcon name="super-family" className="ml-auto h-auto w-28 shrink-0 sm:w-48" />
        </div>
        <button
          type="button"
          onClick={() => pushToast("Super Family Plan is coming soon.", "blue")}
          className="duo-btn-3d mt-4 h-11 w-full border-b-4 border-white/60 bg-white text-sm text-[#1E293B] hover:brightness-95"
        >
          Learn more
        </button>
      </section>

      {/* Hearts Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-black text-[rgb(var(--color-black-text))]">Hearts</h2>
          <div className="flex items-center gap-1.5 text-sm font-black text-[rgb(var(--color-macaw))]">
            <GemIcon className="w-4 h-4" />
            <span>{me?.gems ?? 0}</span>
          </div>
        </div>

        <div className="border-t-2 border-[rgb(var(--color-swan))] divide-y-2 divide-[rgb(var(--color-swan))]">
          {/* Refill Hearts */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-5">
            <div className="flex min-w-40 flex-1 items-center gap-3">
              <div className="w-14 h-14 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] flex items-center justify-center shrink-0">
                <ArtworkIcon name="hearts-refill" className="size-9" />
              </div>
              <div>
                <h3 className="font-black text-base text-[rgb(var(--color-black-text))]">
                  Refill Hearts
                </h3>
                <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                  Get full hearts ({me?.hearts ?? 5}/5) so you worry less about mistakes.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={heartsFull || refillMutation.isPending || (me?.gems ?? 0) < 50}
              onClick={handleGemRefill}
              className={`shrink-0 h-11 px-5 rounded-xl border-2 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                heartsFull
                  ? "border-[rgb(var(--color-swan))] text-[rgb(var(--color-hare))] cursor-not-allowed"
                  : "bg-[rgb(var(--color-macaw))] border-[rgb(var(--color-whale))] border-b-4 text-white hover:brightness-105 cursor-pointer"
              }`}
            >
              {heartsFull ? (
                "FULL"
              ) : (
                <>
                  <GemIcon className="w-4 h-4" />
                  <span>50</span>
                </>
              )}
            </button>
          </div>

          {/* Practice to Earn Hearts */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-5">
            <div className="flex min-w-40 flex-1 items-center gap-3">
              <div className="w-14 h-14 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] flex items-center justify-center shrink-0">
                <HeartIcon filled className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-black text-base text-[rgb(var(--color-black-text))]">
                  Practice for Hearts
                </h3>
                <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                  Finish a 5-exercise review session to earn +1 heart and +10 XP.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/lesson/practice")}
              className="shrink-0 h-11 px-5 rounded-xl border-2 border-[rgb(var(--color-whale))] border-b-4 bg-[rgb(var(--color-macaw))] text-white font-black text-xs uppercase tracking-wider hover:brightness-105 cursor-pointer"
            >
              PRACTICE
            </button>
          </div>

          {/* Unlimited Hearts */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-5">
            <div className="flex min-w-40 flex-1 items-center gap-3">
              <div className="w-14 h-14 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] flex items-center justify-center shrink-0">
                <RainbowHeartIcon className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-black text-base text-[rgb(var(--color-black-text))]">
                  Unlimited Hearts
                </h3>
                <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                  Never run out of hearts with Super (Coming Soon).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => pushToast("Unlimited Hearts is a Super placeholder.", "blue")}
              className="shrink-0 h-11 px-5 rounded-xl border-2 border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))] text-[#E84393] font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              FREE TRIAL
            </button>
          </div>
        </div>
      </section>

      {/* Power-Ups Section */}
      <section>
        <h2 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-3">Power-Ups</h2>

        <div className="border-t-2 border-[rgb(var(--color-swan))] divide-y-2 divide-[rgb(var(--color-swan))]">
          <div className="flex flex-wrap items-center justify-between gap-3 py-5">
            <div className="flex min-w-40 flex-1 items-center gap-3">
              <StreakFreezeIcon className="w-14 h-14 shrink-0" />
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-black text-base text-[rgb(var(--color-black-text))]">
                    Streak Freeze
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-[rgb(var(--color-polar))] border border-[rgb(var(--color-swan))] text-[10px] font-black uppercase text-[rgb(var(--color-wolf))]">
                    0 / 2 EQUIPPED
                  </span>
                </div>
                <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mt-0.5">
                  Allows your streak to remain in place for one full day of inactivity (Coming
                  Soon).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => pushToast("Streak Freeze is a Coming Soon placeholder.", "blue")}
              className="shrink-0 h-11 px-4 rounded-xl border-2 border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))] font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <span>GET FOR:</span>
              <GemIcon className="w-4 h-4" />
              <span>200</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-5">
            <div className="flex min-w-40 flex-1 items-center gap-3">
              <ShopPowerUpTimerIcon className="w-14 h-14 shrink-0" />
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-black text-base text-[rgb(var(--color-black-text))]">
                    Timer Boost
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-[rgb(var(--color-polar))] border border-[rgb(var(--color-swan))] text-[10px] font-black uppercase text-[rgb(var(--color-wolf))]">
                    TIMED BLITZ
                  </span>
                </div>
                <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mt-0.5">
                  Add extra seconds during Timed XP Blitz speed challenges (Coming Soon).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                pushToast("Timer Boost purchases are a Coming Soon placeholder.", "blue")
              }
              className="shrink-0 h-11 px-4 rounded-xl border-2 border-[rgb(var(--color-swan))] hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))] font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <span>GET FOR:</span>
              <GemIcon className="w-4 h-4" />
              <span>100</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
