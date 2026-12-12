"use client";

import { Turtle, Volume2 } from "lucide-react";
import { speakSpanish } from "@/lib/sound";

export function PronunciationButtons({ text, enabled }: { text: string; enabled: boolean }) {
  return (
    <span className="inline-flex shrink-0 gap-1">
      <button
        type="button"
        aria-label="Play pronunciation"
        disabled={!enabled}
        className="rounded-lg bg-[rgb(var(--color-macaw))] p-2 text-white disabled:opacity-50"
        onClick={() => speakSpanish(text, enabled)}
      >
        <Volume2 size={18} />
      </button>
      <button
        type="button"
        aria-label="Play slow pronunciation"
        disabled={!enabled}
        className="rounded-lg bg-[rgb(var(--color-macaw))] p-2 text-white disabled:opacity-50"
        onClick={() => speakSpanish(text, enabled, true)}
      >
        <Turtle size={18} />
      </button>
    </span>
  );
}
