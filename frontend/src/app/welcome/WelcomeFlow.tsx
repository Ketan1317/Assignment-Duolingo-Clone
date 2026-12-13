"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CalendarClock,
  Clock,
  Compass,
  Ellipsis,
  GraduationCap,
  Hourglass,
  Music,
  Newspaper,
  Plane,
  Search,
  SignalHigh,
  SignalLow,
  SignalMedium,
  SignalZero,
  Sparkles,
  Timer,
  Users,
  Video,
} from "lucide-react";
import { DuoButton } from "@/components/ui/DuoButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { WelcomeMascot } from "./WelcomeMascot";

const QUESTIONS = [
  {
    title: "Where did you first find us?",
    mascotIcon: Compass,
    accent: "text-[rgb(var(--color-macaw))]",
    options: [
      { label: "Online video", icon: Video },
      { label: "Search engine", icon: Search },
      { label: "Social media", icon: Music },
      { label: "Article or blog", icon: Newspaper },
      { label: "Someone recommended it", icon: Users },
      { label: "Somewhere else", icon: Ellipsis },
    ],
  },
  {
    title: "What brings you to Spanish?",
    mascotIcon: Sparkles,
    accent: "text-[rgb(var(--color-beetle))]",
    options: [
      { label: "Talk with people", icon: Users },
      { label: "Get ready for a trip", icon: Plane },
      { label: "Learn for work", icon: Briefcase },
      { label: "Keep up with school", icon: GraduationCap },
      { label: "Learn for fun", icon: Sparkles },
    ],
  },
  {
    title: "Where are you with Spanish today?",
    mascotIcon: BookOpen,
    accent: "text-[rgb(var(--color-tree-frog))]",
    options: [
      { label: "Starting from zero", icon: SignalZero },
      { label: "I recognize a few words", icon: SignalLow },
      { label: "I can handle a short conversation", icon: SignalMedium },
      { label: "I can talk about everyday topics", icon: SignalHigh },
    ],
  },
  {
    title: "How much time can you set aside each day?",
    mascotIcon: Clock,
    accent: "text-[rgb(var(--color-fox))]",
    options: [
      { label: "5 minutes", icon: Clock },
      { label: "10 minutes", icon: Timer },
      { label: "15 minutes", icon: Hourglass },
      { label: "20 minutes", icon: CalendarClock },
    ],
  },
];

export function WelcomeFlow() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const question = QUESTIONS[step];
  const isLastQuestion = step === QUESTIONS.length - 1;

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    router.prefetch("/learn");
  }, [router]);

  function continueToNextStep(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answers[step]) return;

    if (isLastQuestion) {
      router.replace("/learn");
      return;
    }

    setStep(step + 1);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center px-5 py-8 text-[rgb(var(--color-eel))] sm:px-10">
      <div className="mb-5 flex items-center justify-between gap-4">
        {step === 0 ? (
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-bold">
            <ArrowLeft size={18} aria-hidden="true" />
            Home
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="inline-flex min-h-11 items-center gap-2 font-bold"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Back
          </button>
        )}
        <span className="text-sm font-bold">
          Question {step + 1} of {QUESTIONS.length}
        </span>
      </div>
      <ProgressBar
        percent={((step + 1) / QUESTIONS.length) * 100}
        heightClassName="h-2"
        ariaLabel="Welcome progress"
      />
      <form
        onSubmit={continueToNextStep}
        className="mt-6 rounded-3xl border-2 border-[rgb(var(--color-swan))] p-5 sm:p-8"
      >
        <div className="flex items-center gap-3 sm:gap-5">
          <div className={question.accent}>
            <WelcomeMascot icon={question.mascotIcon} />
          </div>
          <h1
            ref={headingRef}
            id="welcome-question"
            tabIndex={-1}
            className="text-2xl font-black sm:text-3xl"
          >
            {question.title}
          </h1>
        </div>
        <div
          key={step}
          role="radiogroup"
          aria-labelledby="welcome-question"
          className="mt-5 grid gap-2 sm:grid-cols-2"
        >
          {question.options.map(({ label, icon: Icon }) => (
            <label key={label} className="relative cursor-pointer">
              <input
                type="radio"
                name="welcome-answer"
                value={label}
                checked={answers[step] === label}
                onChange={() => setAnswers({ ...answers, [step]: label })}
                className="peer sr-only"
              />
              <span className="flex h-full min-h-14 items-center gap-3 rounded-xl border-2 border-transparent bg-[rgb(var(--color-polar))] px-3 py-2 font-bold peer-checked:border-[rgb(var(--color-macaw))] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-lg bg-[rgb(var(--color-snow))] ${question.accent}`}
                >
                  <Icon size={20} aria-hidden="true" strokeWidth={2.5} />
                </span>
                {label}
              </span>
            </label>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <DuoButton type="submit" disabled={!answers[step]} className="w-full sm:w-auto">
            {isLastQuestion ? "Go to dashboard" : "Next"}
          </DuoButton>
        </div>
      </form>
    </main>
  );
}
