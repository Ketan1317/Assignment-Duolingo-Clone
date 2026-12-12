"use client";

import Link from "next/link";
import { useState } from "react";

import { Turtle } from "lucide-react";
import { ArtworkIcon } from "@/components/icons/ArtworkIcon";
import { useMeQuery } from "@/features/gamification/hooks";
import { speakSpanish } from "@/lib/sound";
import { useUiStore } from "@/stores/uiStore";

interface SpanishSound {
  id: string;
  symbol: string;
  exampleWord: string;
  spokenSample: string;
}

const VOWELS: SpanishSound[] = [
  {
    id: "a",
    symbol: "a",
    exampleWord: "casa",
    spokenSample: "a, casa",
  },
  {
    id: "e",
    symbol: "e",
    exampleWord: "leche",
    spokenSample: "e, leche",
  },
  {
    id: "i",
    symbol: "i",
    exampleWord: "vino",
    spokenSample: "i, vino",
  },
  {
    id: "o",
    symbol: "o",
    exampleWord: "hola",
    spokenSample: "o, hola",
  },
  {
    id: "u",
    symbol: "u",
    exampleWord: "uno",
    spokenSample: "u, uno",
  },
];

const CONSONANTS: SpanishSound[] = [
  {
    id: "b-v",
    symbol: "b / v",
    exampleWord: "bueno",
    spokenSample: "bueno, vaso",
  },
  {
    id: "c",
    symbol: "c",
    exampleWord: "café",
    spokenSample: "café, cinco",
  },
  {
    id: "ch",
    symbol: "ch",
    exampleWord: "chico",
    spokenSample: "chico",
  },
  {
    id: "d",
    symbol: "d",
    exampleWord: "día",
    spokenSample: "día, todo",
  },
  {
    id: "g",
    symbol: "g",
    exampleWord: "gato",
    spokenSample: "gato, gente",
  },
  {
    id: "h",
    symbol: "h",
    exampleWord: "hotel",
    spokenSample: "hola, hotel",
  },
  {
    id: "j",
    symbol: "j",
    exampleWord: "jugo",
    spokenSample: "jugo, rojo",
  },
  {
    id: "ll",
    symbol: "ll",
    exampleWord: "calle",
    spokenSample: "calle, llama",
  },
  {
    id: "enie",
    symbol: "ñ",
    exampleWord: "niño",
    spokenSample: "niño, mañana",
  },
  {
    id: "qu",
    symbol: "qu",
    exampleWord: "queso",
    spokenSample: "queso, quiero",
  },
  {
    id: "r",
    symbol: "r",
    exampleWord: "pero",
    spokenSample: "pero, para",
  },
  {
    id: "rr",
    symbol: "rr",
    exampleWord: "perro",
    spokenSample: "perro, carro",
  },
  {
    id: "y",
    symbol: "y",
    exampleWord: "yo",
    spokenSample: "yo, desayuno",
  },
  {
    id: "z",
    symbol: "z",
    exampleWord: "zapato",
    spokenSample: "zapato, azul",
  },
];

const ACCENT_SOUNDS: SpanishSound[] = [
  {
    id: "a-acc",
    symbol: "á",
    exampleWord: "papá",
    spokenSample: "papá",
  },
  {
    id: "e-acc",
    symbol: "é",
    exampleWord: "té",
    spokenSample: "té, café",
  },
  {
    id: "i-acc",
    symbol: "í",
    exampleWord: "sí",
    spokenSample: "sí, frío",
  },
  {
    id: "o-acc",
    symbol: "ó",
    exampleWord: "adiós",
    spokenSample: "adiós",
  },
  {
    id: "u-acc",
    symbol: "ú",
    exampleWord: "tú",
    spokenSample: "tú, menú",
  },
  {
    id: "u-dia",
    symbol: "ü",
    exampleWord: "pingüino",
    spokenSample: "pingüino",
  },
];

const SOUND_GROUPS = [
  { title: "Vowels", sounds: VOWELS },
  { title: "Consonants", sounds: CONSONANTS },
  { title: "Accents and special forms", sounds: ACCENT_SOUNDS },
];

export default function SoundsPage() {
  const { data: me } = useMeQuery();
  const soundEnabled = me?.sound_enabled ?? true;
  const listeningEnabled = me?.listening_exercises_enabled ?? true;
  const pushToast = useUiStore((state) => state.pushToast);
  const [slowMode, setSlowMode] = useState(false);

  function playSound(sound: SpanishSound) {
    speakSpanish(sound.spokenSample, soundEnabled, slowMode, () =>
      pushToast("Pronunciation audio is unavailable on this device.", "blue"),
    );
  }

  return (
    <div className="space-y-7">
      <header className="mx-auto flex max-w-lg flex-col items-center px-1 pt-2 text-center sm:pt-5">
        <h1 className="text-3xl leading-tight font-black sm:text-4xl">Practice Spanish sounds</h1>
        <p className="mx-auto mt-3 max-w-sm text-base font-semibold text-[rgb(var(--color-wolf))]">
          Listen to a word, then choose what you heard.
        </p>
        <Link
          href="/lesson/listening"
          aria-disabled={!listeningEnabled}
          onClick={(event) => {
            if (!listeningEnabled) event.preventDefault();
          }}
          className="duo-btn-3d mx-auto mt-5 min-h-12 w-full max-w-xs gap-2 rounded-xl border-b-4 border-[rgb(var(--color-whale))] bg-[rgb(var(--color-macaw))] px-4 py-2 text-sm font-black text-[#777777] hover:brightness-105 sm:mt-6"
          aria-label="Start Spanish listening challenge, earn 10 XP"
        >
          <ArtworkIcon name="path-listening" className="size-5 shrink-0 brightness-0" />
          {listeningEnabled ? "Start · +10 XP" : "Listening exercises are off"}
        </Link>
        {!listeningEnabled && (
          <Link
            href="/settings"
            className="mt-2 text-sm font-bold text-[rgb(var(--color-macaw))] underline"
          >
            Enable listening exercises in Settings
          </Link>
        )}
        {soundEnabled ? (
          <button
            type="button"
            aria-pressed={slowMode}
            onClick={() => setSlowMode((slow) => !slow)}
            className="mx-auto mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-bold text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))] aria-pressed:bg-[rgb(var(--color-iguana))] aria-pressed:text-[rgb(var(--color-macaw))]"
          >
            <Turtle aria-hidden="true" className="size-4" />
            Slow audio
          </button>
        ) : (
          <Link
            href="/settings"
            className="mt-3 inline-flex min-h-10 items-center text-sm font-bold text-[rgb(var(--color-macaw))] underline"
          >
            Enable sound in Settings
          </Link>
        )}
      </header>

      {SOUND_GROUPS.map(({ title, sounds }) => (
        <section key={title} className="space-y-3">
          <h2 className="flex items-center gap-3 text-center text-lg font-black before:h-px before:flex-1 before:bg-[rgb(var(--color-swan))] after:h-px after:flex-1 after:bg-[rgb(var(--color-swan))]">
            {title}
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {sounds.map((sound) => (
              <button
                key={sound.id}
                type="button"
                disabled={!soundEnabled}
                onClick={() => playSound(sound)}
                aria-label={`Play Spanish sound ${sound.symbol}, example ${sound.exampleWord}`}
                className="flex min-h-16 min-w-0 flex-col items-center justify-center rounded-xl border-2 border-b-4 border-[rgb(var(--color-swan))] px-1 py-2 text-center enabled:cursor-pointer enabled:hover:bg-[rgb(var(--color-polar))] enabled:active:translate-y-px enabled:active:bg-[rgb(var(--color-iguana))] sm:min-h-20"
              >
                <span className="text-xl leading-tight font-black">{sound.symbol}</span>
                <span
                  lang="es"
                  className="break-words text-sm font-semibold text-[rgb(var(--color-wolf))]"
                >
                  {sound.exampleWord}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
