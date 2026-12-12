"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Snowflake, Sparkles } from "lucide-react";
import React from "react";

import { GemIcon, HeartIcon } from "@/components/icons/DuoIcons";
import { DuoButton } from "@/components/ui/DuoButton";
import { api } from "@/lib/api";
import { useUiStore } from "@/stores/uiStore";

export default function ShopPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.getMe });

  const refillMutation = useMutation({
    mutationFn: () => api.refillHearts("gems"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      pushToast("Refilled to 5 hearts!", "green");
    },
    onError: (err: Error) => {
      pushToast(err.message, "red");
    },
  });

  const heartsFull = (me?.hearts ?? 5) >= (me?.max_hearts ?? 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[rgb(var(--color-black-text))]">Shop</h1>
          <p className="text-sm font-bold text-[rgb(var(--color-wolf))]">
            Refill hearts or preview upcoming power-ups.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))]">
          <GemIcon className="w-5 h-5" />
          <span className="font-black text-[rgb(var(--color-macaw))]">{me?.gems ?? 0} Gems</span>
        </div>
      </div>

      {/* Hearts Section */}
      <div className="space-y-3">
        <h2 className="text-lg font-black text-[rgb(var(--color-black-text))]">Hearts</h2>

        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFE4E6] flex items-center justify-center shrink-0">
              <HeartIcon filled className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-extrabold text-[rgb(var(--color-black-text))]">Refill Hearts</h3>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                Restore to full 5 hearts ({me?.hearts ?? 5}/5 currently).
              </p>
            </div>
          </div>

          <DuoButton
            variant="green"
            disabled={heartsFull || refillMutation.isPending || (me?.gems ?? 0) < 50}
            onClick={() => refillMutation.mutate()}
            className="gap-2 shrink-0"
          >
            <GemIcon className="w-4 h-4" />
            <span>{heartsFull ? "FULL" : "50 GEMS"}</span>
          </DuoButton>
        </div>

        <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EBF8FF] flex items-center justify-center shrink-0">
              <HeartIcon filled className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-extrabold text-[rgb(var(--color-black-text))]">Practice to Earn Hearts</h3>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                Complete a short 5-exercise review session to gain +1 heart and +10 XP.
              </p>
            </div>
          </div>

          <DuoButton variant="blue" onClick={() => router.push("/lesson/practice")} className="shrink-0">
            PRACTICE
          </DuoButton>
        </div>
      </div>

      {/* Mocked / Placeholder Items */}
      <div className="space-y-3">
        <h2 className="text-lg font-black text-[rgb(var(--color-black-text))]">Power-Ups & Subscriptions</h2>

        <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
              <Snowflake className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-[rgb(var(--color-black-text))]">Streak Freeze</h3>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                Protect your streak for 1 missed day.
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))]">
            Coming Soon
          </span>
        </div>

        <div className="rounded-2xl border-2 border-dashed border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] text-[#9333EA] flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-[rgb(var(--color-black-text))]">Super Duolingo</h3>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))]">
                Unlimited hearts & personalized practice (In-app purchases mocked).
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[rgb(var(--color-swan))] text-xs font-black uppercase text-[rgb(var(--color-wolf))]">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}
