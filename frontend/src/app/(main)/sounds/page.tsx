"use client";

import { Volume2 } from "lucide-react";
import React, { useState } from "react";

import { useMeQuery } from "@/features/gamification/hooks";
import { playTilePop, speakSpanish } from "@/lib/sound";

interface SpanishSound {
  id: string;
  symbol: string;
  ipa: string;
  hint: string;
  exampleWord: string;
  exampleMeaning: string;
  spokenSample: string;
}

const VOWELS: SpanishSound[] = [
  {
    id: "a",
    symbol: "a",
    ipa: "/a/",
    hint: "like a in father",
    exampleWord: "casa",
    exampleMeaning: "house",
    spokenSample: "a, casa",
  },
  {
    id: "e",
    symbol: "e",
    ipa: "/e/",
    hint: "like e in bet",
    exampleWord: "leche",
    exampleMeaning: "milk",
    spokenSample: "e, leche",
  },
  {
    id: "i",
    symbol: "i",
    ipa: "/i/",
    hint: "like ee in see",
    exampleWord: "vino",
    exampleMeaning: "wine",
    spokenSample: "i, vino",
  },
  {
    id: "o",
    symbol: "o",
    ipa: "/o/",
    hint: "like o in more",
    exampleWord: "hola",
    exampleMeaning: "hello",
    spokenSample: "o, hola",
  },
  {
    id: "u",
    symbol: "u",
    ipa: "/u/",
    hint: "like oo in moon",
    exampleWord: "uno",
    exampleMeaning: "one",
    spokenSample: "u, uno",
  },
];

const CONSONANTS: SpanishSound[] = [
  {
    id: "b-v",
    symbol: "b / v",
    ipa: "/b/",
    hint: "soft b sound",
    exampleWord: "bueno",
    exampleMeaning: "good",
    spokenSample: "bueno, vaso",
  },
  {
    id: "c",
    symbol: "c",
    ipa: "/k, s/",
    hint: "k before a/o/u; s before e/i",
    exampleWord: "café",
    exampleMeaning: "coffee",
    spokenSample: "café, cinco",
  },
  {
    id: "ch",
    symbol: "ch",
    ipa: "/tʃ/",
    hint: "like ch in cheese",
    exampleWord: "chico",
    exampleMeaning: "boy",
    spokenSample: "chico",
  },
  {
    id: "d",
    symbol: "d",
    ipa: "/d/",
    hint: "soft th between vowels",
    exampleWord: "día",
    exampleMeaning: "day",
    spokenSample: "día, todo",
  },
  {
    id: "g",
    symbol: "g",
    ipa: "/ɡ, x/",
    hint: "hard g; h before e/i",
    exampleWord: "gato",
    exampleMeaning: "cat",
    spokenSample: "gato, gente",
  },
  {
    id: "h",
    symbol: "h",
    ipa: "silent",
    hint: "always silent",
    exampleWord: "hotel",
    exampleMeaning: "hotel",
    spokenSample: "hola, hotel",
  },
  {
    id: "j",
    symbol: "j",
    ipa: "/x/",
    hint: "strong breathy h",
    exampleWord: "jugo",
    exampleMeaning: "juice",
    spokenSample: "jugo, rojo",
  },
  {
    id: "ll",
    symbol: "ll",
    ipa: "/ʝ/",
    hint: "like y in yes",
    exampleWord: "calle",
    exampleMeaning: "street",
    spokenSample: "calle, llama",
  },
  {
    id: "enie",
    symbol: "ñ",
    ipa: "/ɲ/",
    hint: "like ny in canyon",
    exampleWord: "niño",
    exampleMeaning: "child",
    spokenSample: "niño, mañana",
  },
  {
    id: "qu",
    symbol: "qu",
    ipa: "/k/",
    hint: "like k in key",
    exampleWord: "queso",
    exampleMeaning: "cheese",
    spokenSample: "queso, quiero",
  },
  {
    id: "r",
    symbol: "r",
    ipa: "/ɾ/",
    hint: "quick single tap",
    exampleWord: "pero",
    exampleMeaning: "but",
    spokenSample: "pero, para",
  },
  {
    id: "rr",
    symbol: "rr",
    ipa: "/r/",
    hint: "rolled trill r",
    exampleWord: "perro",
    exampleMeaning: "dog",
    spokenSample: "perro, carro",
  },
  {
    id: "y",
    symbol: "y",
    ipa: "/ʝ/",
    hint: "like y in yes",
    exampleWord: "yo",
    exampleMeaning: "I",
    spokenSample: "yo, desayuno",
  },
  {
    id: "z",
    symbol: "z",
    ipa: "/s/",
    hint: "clear s sound",
    exampleWord: "zapato",
    exampleMeaning: "shoe",
    spokenSample: "zapato, azul",
  },
];

const ACCENT_SOUNDS: SpanishSound[] = [
  {
    id: "a-acc",
    symbol: "á",
    ipa: "/ˈa/",
    hint: "stressed a vowel",
    exampleWord: "papá",
    exampleMeaning: "dad",
    spokenSample: "papá",
  },
  {
    id: "e-acc",
    symbol: "é",
    ipa: "/ˈe/",
    hint: "stressed e vowel",
    exampleWord: "té",
    exampleMeaning: "tea",
    spokenSample: "té, café",
  },
  {
    id: "i-acc",
    symbol: "í",
    ipa: "/ˈi/",
    hint: "stressed i vowel",
    exampleWord: "sí",
    exampleMeaning: "yes",
    spokenSample: "sí, frío",
  },
  {
    id: "o-acc",
    symbol: "ó",
    ipa: "/ˈo/",
    hint: "stressed o vowel",
    exampleWord: "adiós",
    exampleMeaning: "goodbye",
    spokenSample: "adiós",
  },
  {
    id: "u-acc",
    symbol: "ú",
    ipa: "/ˈu/",
    hint: "stressed u vowel",
    exampleWord: "tú",
    exampleMeaning: "you",
    spokenSample: "tú, menú",
  },
  {
    id: "u-dia",
    symbol: "ü",
    ipa: "/w/",
    hint: "pronounced w after g",
    exampleWord: "pingüino",
    exampleMeaning: "penguin",
    spokenSample: "pingüino",
  },
];

const ALL_SOUNDS = [...VOWELS, ...CONSONANTS, ...ACCENT_SOUNDS];

export default function SoundsPage() {
  const { data: me } = useMeQuery();
  const soundEnabled = me?.sound_enabled ?? true;
  const [selectedSound, setSelectedSound] = useState<SpanishSound>(VOWELS[0]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [listens, setListens] = useState<Record<string, number>>({});
  const [slowMode, setSlowMode] = useState(false);

  const playSound = (item: SpanishSound, slowOverride?: boolean) => {
    const useSlow = slowOverride ?? slowMode;
    setSelectedSound(item);
    setActiveId(item.id);
    setListens((prev) => ({
      ...prev,
      [item.id]: Math.min(3, (prev[item.id] ?? 0) + 1),
    }));

    if (soundEnabled) {
      playTilePop(true);
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window && soundEnabled) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(item.spokenSample);
        utter.lang = "es-ES";
        utter.rate = useSlow ? 0.62 : 0.92;
        window.speechSynthesis.speak(utter);
      } catch {
        speakSpanish(item.exampleWord, soundEnabled);
      }
    }

    setTimeout(() => {
      setActiveId((curr) => (curr === item.id ? null : curr));
    }, 550);
  };

  const renderSection = (title: string, description: string, items: SpanishSound[]) => (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4 border-b-2 border-[rgb(var(--color-swan))] pb-2">
        <div>
          <h2 className="text-[17px] sm:text-[18px] font-black text-[rgb(var(--color-black-text))]">
            {title}
          </h2>
          <p className="text-[13px] font-semibold text-[rgb(var(--color-wolf))]">{description}</p>
        </div>
        <span className="text-[11px] font-black uppercase tracking-wider text-[rgb(var(--color-hare))] shrink-0">
          {items.length} sounds
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {items.map((item) => {
          const isSelected = selectedSound.id === item.id;
          const isPlaying = activeId === item.id;
          const level = listens[item.id] ?? 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => playSound(item)}
              aria-label={`Play Spanish sound ${item.symbol}, example ${item.exampleWord}`}
              className={`group relative rounded-2xl border-2 border-b-4 px-3 py-3.5 text-center transition-all cursor-pointer active:translate-y-0.5 active:border-b-2 ${
                isPlaying || isSelected
                  ? "border-[rgb(var(--color-sky-border))] border-b-[rgb(var(--color-macaw))] bg-[rgb(var(--color-iguana))]"
                  : "border-[rgb(var(--color-swan))] border-b-[rgb(var(--color-locked-lip))] bg-[rgb(var(--color-snow))] hover:bg-[rgb(var(--color-polar))]"
              }`}
            >
              <span
                className={`absolute top-2.5 right-2.5 transition-colors ${
                  isPlaying
                    ? "text-[rgb(var(--color-macaw))]"
                    : "text-[rgb(var(--color-hare))] group-hover:text-[rgb(var(--color-macaw))]"
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </span>

              <p className="text-[22px] font-black text-[rgb(var(--color-black-text))] leading-none mb-1">
                {item.symbol}
              </p>
              <p className="text-[11px] font-extrabold text-[rgb(var(--color-macaw))] mb-0.5">
                {item.ipa}
              </p>
              <p className="text-[12px] font-bold text-[rgb(var(--color-wolf))] truncate mb-2.5">
                {item.exampleWord}
              </p>

              <div className="h-1.5 rounded-full bg-[rgb(var(--color-swan))] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#FFC700] transition-all duration-300"
                  style={{ width: `${Math.round((level / 3) * 100)}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="space-y-6">
      {/* Header matching Duolingo's Sounds page */}
      <header className="text-center sm:text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-black text-[rgb(var(--color-black-text))] leading-tight">
            Let&apos;s learn Spanish sounds!
          </h1>
          <p className="text-[13.5px] font-semibold text-[rgb(var(--color-wolf))] mt-1">
            Tap any sound tile below to listen to native Spanish pronunciation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSlowMode((v) => !v)}
          aria-pressed={slowMode}
          className={`shrink-0 self-center sm:self-auto px-3.5 h-10 rounded-xl border-2 border-b-4 font-extrabold text-[12px] uppercase tracking-wider transition-colors cursor-pointer ${
            slowMode
              ? "bg-[rgb(var(--color-iguana))] border-[rgb(var(--color-sky-border))] border-b-[rgb(var(--color-macaw))] text-[rgb(var(--color-macaw))]"
              : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))] border-b-[rgb(var(--color-locked-lip))] text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))]"
          }`}
        >
          {slowMode ? "Slow Audio: On" : "Slow Audio: Off"}
        </button>
      </header>

      {!soundEnabled && (
        <div
          role="status"
          className="rounded-2xl border-2 border-[#FFC700] bg-[#FFF8D6] px-5 py-3 text-sm font-bold text-[#7A5400]"
        >
          Sound effects are currently muted in Settings. Enable sound effects to hear spoken tiles.
        </div>
      )}

      {/* Selected Sound Listener Card (audio only — no tests) */}
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[rgb(var(--color-iguana))] border-2 border-[rgb(var(--color-sky-border))] flex items-center justify-center text-[30px] font-black text-[rgb(var(--color-macaw))] shrink-0">
            {selectedSound.symbol}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[20px] font-black text-[rgb(var(--color-black-text))]">
                {selectedSound.exampleWord}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[rgb(var(--color-polar))] text-xs font-black text-[rgb(var(--color-macaw))]">
                {selectedSound.ipa}
              </span>
              <span className="text-sm font-bold text-[rgb(var(--color-wolf))]">
                “{selectedSound.exampleMeaning}”
              </span>
            </div>
            <p className="text-[14.5px] font-semibold text-[rgb(var(--color-wolf))] mt-1">
              Pronunciation guide: {selectedSound.hint}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => playSound(selectedSound, false)}
            className="duo-btn-3d flex-1 sm:flex-none px-5 h-11 bg-[rgb(var(--color-macaw))] text-white border-b-4 border-[rgb(var(--color-macaw-shadow))] text-[13.5px] gap-2"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen</span>
          </button>
          <button
            type="button"
            onClick={() => playSound(selectedSound, true)}
            className="duo-btn-3d px-4 h-11 bg-[rgb(var(--color-snow))] text-[rgb(var(--color-macaw))] border-2 border-[rgb(var(--color-swan))] border-b-4 border-b-[rgb(var(--color-locked-lip))] hover:bg-[rgb(var(--color-polar))] text-[13px]"
          >
            Slow
          </button>
        </div>
      </div>

      {/* Sound Grids */}
      <div className="space-y-9">
        {renderSection("Vowels", "Clear, crisp single-sound Spanish vowels", VOWELS)}
        {renderSection("Consonants", "Core consonants and signature digraphs", CONSONANTS)}
        {renderSection(
          "Accented Vowels & Special Forms",
          "Stress marks and special combinations",
          ACCENT_SOUNDS,
        )}
      </div>

      <footer className="text-xs font-bold text-[rgb(var(--color-hare))] text-center pt-2">
        {ALL_SOUNDS.filter((s) => (listens[s.id] ?? 0) > 0).length} / {ALL_SOUNDS.length} sounds
        explored this session
      </footer>
    </div>
  );
}
