"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";

import { DuolingoWordmark } from "@/components/icons/DuoIcons";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const USING_DUOLINGO_FAQS: FaqItem[] = [
  {
    id: "course",
    question: "How do lessons, units, and the learning path work?",
    answer:
      "Your Spanish course is organized into sequential units with skills and interactive lessons. Complete all lessons in the current skill to unlock the next node along the zigzag path, and click Guidebook at the top of any unit to review key phrases.",
  },
  {
    id: "streak",
    question: "What is a streak?",
    answer:
      "A streak counts how many consecutive calendar days you have completed at least one lesson. Completing a second lesson on the same day keeps the streak steady, while missing a day resets the counter to 1 on your next completed lesson.",
  },
  {
    id: "leaderboard",
    question: "What are leaderboards and leagues?",
    answer:
      "Leaderboards group you with other learners by Weekly XP earned from daily lesson completions. Finishing in the promotion zone (top 3) advances you toward the next league when the weekly cycle resets.",
  },
  {
    id: "hearts",
    question: "How do hearts and heart regeneration work?",
    answer:
      "You start with 5 hearts. Each wrong answer costs 1 heart, and reaching 0 hearts ends an active lesson attempt without XP. Hearts regenerate automatically 1 per 30 minutes, or you can refill right away using Gems in the Shop or Practice mode.",
  },
  {
    id: "quests",
    question: "How do Daily Quests and XP goals work?",
    answer:
      "You can pick a Daily XP Goal (10, 20, 30, or 50 XP) in Settings. Every completed lesson awards base XP plus a bonus for perfect accuracy, filling both your Daily Quest bar and your weekly leaderboard total.",
  },
  {
    id: "shortcuts",
    question: "Are keyboard shortcuts supported during lessons?",
    answer:
      "Yes! Press keys 1–4 to pick multiple-choice or fill-in-the-blank options, press Enter to submit or advance to the next exercise, Backspace to remove the last word-bank chip, and Esc to open exit confirmation.",
  },
  {
    id: "speaking",
    question: "How do speaking exercises work?",
    answer:
      "Some Spanish lessons include a speaking prompt. If the server has Deepgram configured, you can grant microphone access and record your answer. If the microphone or speech service is unavailable, choose Can't speak now to continue without losing a heart.",
  },
  {
    id: "placeholders",
    question: "Which features are mocked or Coming Soon?",
    answer:
      "Spanish is the playable course. Other languages, social features, and paid Super purchases are previews. The demo uses one shared learner, so you can start a lesson without signing in. In development, Settings also lets you advance the simulated date to test streaks.",
  },
];

export default function HelpPage() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[rgb(var(--color-snow))] text-[rgb(var(--color-black-text))]">
      {/* Top minimalist header matching duolingo.com/help */}
      <header className="border-b-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]">
        <div className="max-w-[1040px] mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/learn" aria-label="Back to Learn">
            <DuolingoWordmark />
          </Link>

          <Link
            href="/learn"
            className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline"
          >
            Back to Learn
          </Link>
        </div>
      </header>

      <main className="max-w-[780px] mx-auto px-5 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[12px] font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] mb-7"
        >
          <Link href="/help" className="hover:underline">
            Help Center
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[rgb(var(--color-hare))]" strokeWidth={3} />
          <Link href="/learn" className="hover:underline">
            Home
          </Link>
        </nav>

        <h1 className="text-[26px] sm:text-[30px] font-black text-center text-[rgb(var(--color-black-text))] mb-8">
          Frequently Asked Questions
        </h1>

        <section className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] divide-y-2 divide-[rgb(var(--color-swan))] overflow-hidden">
          <div className="px-6 py-4">
            <h2 className="text-[15px] font-black text-[rgb(var(--color-macaw))]">
              Using Duolingo
            </h2>
          </div>

          {USING_DUOLINGO_FAQS.map((item) => {
            const isOpen = Boolean(openIds[item.id]);
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(item.id)}
                  className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-left hover:bg-[rgb(var(--color-polar))] transition-colors cursor-pointer"
                >
                  <span className="text-[15px] font-extrabold text-[rgb(var(--color-black-text))]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[rgb(var(--color-wolf))] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-0.5 text-[14px] font-semibold leading-relaxed text-[rgb(var(--color-wolf))]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
