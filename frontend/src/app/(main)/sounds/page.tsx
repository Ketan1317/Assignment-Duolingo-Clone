"use client";

import Link from "next/link";
import { useState } from "react";

import { ArrowRight, Headphones, Turtle } from "lucide-react";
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
  const pushToast = useUiStore((state) => state.pushToast);
  const [slowMode, setSlowMode] = useState(false);

  function playSound(sound: SpanishSound) {
    speakSpanish(sound.spokenSample, soundEnabled, slowMode, () =>
      pushToast("Pronunciation audio is unavailable on this device.", "blue"),
    );
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Spanish sounds</h1>
        {soundEnabled ? (
          <button
            type="button"
            aria-pressed={slowMode}
            onClick={() => setSlowMode((slow) => !slow)}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border-2 border-[rgb(var(--color-swan))] px-3 text-sm font-bold text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))] aria-pressed:border-[rgb(var(--color-sky-border))] aria-pressed:bg-[rgb(var(--color-iguana))] aria-pressed:text-[rgb(var(--color-macaw))]"
          >
            <Turtle aria-hidden="true" className="size-4" />
            Slow audio
          </button>
        ) : (
          <Link
            href="/settings"
            className="text-sm font-bold text-[rgb(var(--color-macaw))] underline"
          >
            Enable sound in Settings
          </Link>
        )}
      </header>

      <Link
        href="/lesson/listening"
        className="group block rounded-2xl border-2 border-b-4 border-[rgb(var(--color-sky-border))] bg-[rgb(var(--color-iguana))] p-4 hover:border-[rgb(var(--color-macaw))] active:translate-y-px sm:p-5"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[rgb(var(--color-snow))] text-[rgb(var(--color-macaw))] sm:size-14">
            <Headphones aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 className="text-lg leading-tight font-black">Listening challenge</h2>
            <p className="mt-1 text-sm font-bold text-[rgb(var(--color-wolf))]">
              Hear a word and choose what you heard.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[rgb(var(--color-sky-border))]/40 pt-3">
          <span className="text-sm font-black text-[rgb(var(--color-eel))]">
            5 questions · +10 XP
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-[rgb(var(--color-snow))] px-3 py-2 text-sm font-black text-[rgb(var(--color-eel))] group-hover:text-[rgb(var(--color-macaw))]">
            Start challenge <ArrowRight aria-hidden="true" className="size-4" />
          </span>
        </div>
      </Link>

      {SOUND_GROUPS.map(({ title, sounds }) => (
        <section key={title} className="space-y-3">
          <h2 className="border-b border-[rgb(var(--color-swan))] pb-2 text-lg font-black">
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
