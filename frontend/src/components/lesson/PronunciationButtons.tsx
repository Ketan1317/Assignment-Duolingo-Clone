"use client";

import { Turtle, Volume2 } from "lucide-react";
import { speakSpanish } from "@/lib/sound";
import { useUiStore } from "@/stores/uiStore";

export function PronunciationButtons({ text, enabled }: { text: string; enabled: boolean }) {
  const pushToast = useUiStore((state) => state.pushToast);
  const play = (slow: boolean) =>
    speakSpanish(text, enabled, slow, () =>
      pushToast("Pronunciation audio is unavailable on this device.", "blue"),
    );
  return (
    <span className="inline-flex shrink-0 gap-1">
      <button
        type="button"
        aria-label="Play pronunciation"
        disabled={!enabled}
        className="rounded-lg bg-[rgb(var(--color-macaw))] p-2 text-white disabled:opacity-50"
        onClick={() => play(false)}
      >
        <Volume2 size={18} />
      </button>
      <button
        type="button"
        aria-label="Play slow pronunciation"
        disabled={!enabled}
        className="rounded-lg bg-[rgb(var(--color-macaw))] p-2 text-white disabled:opacity-50"
        onClick={() => play(true)}
      >
        <Turtle size={18} />
      </button>
    </span>
  );
}
