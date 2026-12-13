"use client";

import { Turtle, Volume2 } from "lucide-react";
import { speakSpanish } from "@/lib/sound";
import { useUiStore } from "@/stores/uiStore";

export function PronunciationButtons({
  text,
  showLabels = false,
  requiredForListening = false,
}: {
  text: string;
  showLabels?: boolean;
  requiredForListening?: boolean;
}) {
  const pushToast = useUiStore((state) => state.pushToast);
  const pronunciationAudio = useUiStore((state) => state.pronunciationAudio);
  const enabled = requiredForListening || pronunciationAudio;
  const play = (slow: boolean) =>
    speakSpanish(text, enabled, slow, () =>
      pushToast("Pronunciation audio is unavailable on this device.", "blue"),
    );
  return (
    <span className="inline-flex shrink-0 flex-wrap gap-2">
      <button
        type="button"
        aria-label="Play pronunciation"
        disabled={!enabled}
        className="inline-flex items-center gap-2 rounded-lg bg-[rgb(var(--color-macaw))] p-2 font-black text-[rgb(var(--color-snow))] disabled:opacity-50"
        onClick={() => play(false)}
      >
        <Volume2 size={18} />
        {showLabels && <span>Play word</span>}
      </button>
      <button
        type="button"
        aria-label="Play slow pronunciation"
        disabled={!enabled}
        className="inline-flex items-center gap-2 rounded-lg bg-[rgb(var(--color-macaw))] p-2 font-black text-[rgb(var(--color-snow))] disabled:opacity-50"
        onClick={() => play(true)}
      >
        <Turtle size={18} />
        {showLabels && <span>Slow</span>}
      </button>
    </span>
  );
}
