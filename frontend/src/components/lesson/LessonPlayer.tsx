"use client";

import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Clock, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useCallback, useEffect, useRef, useState } from "react";

import {
  DuoMascot,
  HeartIcon,
  LightningBoltIcon,
  StreakFlameIcon,
  TargetBullseyeIcon,
} from "@/components/icons/DuoIcons";
import { ExerciseRenderer } from "@/components/lesson/ExerciseRenderer";
import { OutOfHeartsModal } from "@/components/modals/OutOfHeartsModal";
import { DuoButton } from "@/components/ui/DuoButton";
import { ApiError, api } from "@/lib/api";
import { playCelebrationFanfare, playCorrectChime, playWrongTone } from "@/lib/sound";
import { useUiStore } from "@/stores/uiStore";
import type {
  AnswerPayload,
  AnswerResponse,
  CompleteLessonResponse,
  Exercise,
} from "@/types/api";

const CONFETTI_PIECES = [
  { x: -160, y: -95, color: "#58CC02", rotate: 35 },
  { x: -105, y: -135, color: "#FFC700", rotate: -45 },
  { x: -50, y: -115, color: "#1CB0F6", rotate: 70 },
  { x: 50, y: -120, color: "#FF4B4B", rotate: -65 },
  { x: 110, y: -130, color: "#CE82FF", rotate: 45 },
  { x: 165, y: -90, color: "#FF9600", rotate: -35 },
  { x: -130, y: -35, color: "#1CB0F6", rotate: 20 },
  { x: 135, y: -35, color: "#58CC02", rotate: -25 },
];

function AnimatedXpCounter({ target }: { target: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame = 0;
    const steps = 18;
    const id = setInterval(() => {
      frame += 1;
      setDisplay(Math.round((target * frame) / steps));
      if (frame >= steps) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [target]);
  return <span>+{display}</span>;
}

export function LessonPlayer({
  mode,
  lessonId,
  timed = false,
}: {
  mode: "standard" | "practice";
  lessonId?: number;
  timed?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.getMe });
  const soundEnabled = me?.sound_enabled ?? true;

  const storageKey =
    mode === "practice"
      ? timed
        ? "duo_active_timed_practice_session"
        : "duo_active_practice_session"
      : `duo_active_lesson_${lessonId}`;
  const queueStorageKey = `${storageKey}_queue`;

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState<string>("Lesson");
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [queue, setQueue] = useState<Exercise[]>([]);
  const [totalUnique, setTotalUnique] = useState<number>(5);
  const [completedUniqueIds, setCompletedUniqueIds] = useState<number[]>([]);
  const [hearts, setHearts] = useState<number>(5);
  const [comboCount, setComboCount] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(timed ? 60 : null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [outOfHeartsModal, setOutOfHeartsModal] = useState(false);

  const [currentAnswer, setCurrentAnswer] = useState<AnswerPayload | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<AnswerResponse | null>(null);
  const [completion, setCompletion] = useState<CompleteLessonResponse | null>(null);
  const [quitConfirmOpen, setQuitConfirmOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewLog, setReviewLog] = useState<Array<{ prompt: string; solution: string; correct: boolean }>>([]);

  const attemptKeyRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    async function init() {
      setLoading(true);
      try {
        const existingId = sessionStorage.getItem(storageKey);
        if (existingId) {
          try {
            const resumed = await api.resumeSession(existingId);
            if (resumed.status === "in_progress") {
              const doneSet = new Set(resumed.completed_exercise_ids);
              const remaining = resumed.exercises.filter((ex) => !doneSet.has(ex.id));
              if (remaining.length > 0) {
                let orderedRemaining = remaining;
                try {
                  const savedOrder = JSON.parse(sessionStorage.getItem(queueStorageKey) ?? "[]") as number[];
                  if (Array.isArray(savedOrder) && savedOrder.length > 0) {
                    const remainingById = new Map(remaining.map((ex) => [ex.id, ex]));
                    const fromSaved = savedOrder
                      .map((id) => remainingById.get(id))
                      .filter((x): x is Exercise => Boolean(x));
                    const missing = remaining.filter((ex) => !savedOrder.includes(ex.id));
                    orderedRemaining = [...fromSaved, ...missing];
                  }
                } catch {
                  // fallback
                }
                setSessionId(resumed.session_id);
                setLessonTitle(resumed.lesson_title);
                setAllExercises(resumed.exercises);
                setTotalUnique(resumed.exercises.length);
                setCompletedUniqueIds(resumed.completed_exercise_ids);
                setQueue(orderedRemaining);
                setHearts(resumed.hearts);
                setLoading(false);
                return;
              }
            }
          } catch {
            sessionStorage.removeItem(storageKey);
          }
        }

        const started =
          mode === "practice" ? await api.startPractice(timed) : await api.startLesson(lessonId!);

        sessionStorage.setItem(storageKey, started.session_id);
        sessionStorage.setItem(queueStorageKey, JSON.stringify(started.exercises.map((e) => e.id)));
        setSessionId(started.session_id);
        setLessonTitle(started.lesson_title);
        setAllExercises(started.exercises);
        setTotalUnique(started.exercises.length);
        setCompletedUniqueIds([]);
        setQueue(started.exercises);
        setHearts(started.hearts);
        if (started.time_limit_seconds) {
          setSecondsLeft(started.time_limit_seconds);
        }
      } catch (err) {
        if (err instanceof ApiError && err.detail === "OUT_OF_HEARTS") {
          setOutOfHeartsModal(true);
        } else {
          setInitError(err instanceof Error ? err.message : "Failed to start lesson");
        }
      } finally {
        setLoading(false);
      }
    }

    void init();
  }, [lessonId, mode, queueStorageKey, storageKey, timed]);

  useEffect(() => {
    if (!timed || completion || loading || outOfHeartsModal) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => clearInterval(id);
  }, [completion, loading, outOfHeartsModal, timed]);

  const currentExercise = queue[0] ?? null;
  const progressPct = totalUnique > 0 ? Math.round((completedUniqueIds.length / totalUnique) * 100) : 0;

  const handleCheck = useCallback(async () => {
    if (!sessionId || !currentExercise || !currentAnswer || submitting || feedback) return;
    setSubmitting(true);
    if (!attemptKeyRef.current) {
      attemptKeyRef.current = crypto.randomUUID();
    }
    try {
      const res = await api.submitAnswer(sessionId, currentExercise.id, currentAnswer, attemptKeyRef.current);
      setFeedback(res);
      setHearts(res.hearts_remaining);
      setReviewLog((prev) => [
        ...prev,
        {
          prompt: currentExercise.prompt_text,
          solution: res.correct_display || res.feedback_message,
          correct: res.is_correct,
        },
      ]);
      if (res.is_correct) {
        playCorrectChime(soundEnabled);
        setComboCount((c) => c + 1);
        setCompletedUniqueIds((prev) =>
          prev.includes(currentExercise.id) ? prev : [...prev, currentExercise.id]
        );
      } else {
        playWrongTone(soundEnabled);
        setComboCount(0);
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Network error checking answer", "red");
    } finally {
      setSubmitting(false);
    }
  }, [currentAnswer, currentExercise, feedback, pushToast, sessionId, soundEnabled, submitting]);

  const handleContinue = useCallback(async () => {
    if (!feedback || !currentExercise || !sessionId) return;

    if (feedback.session_status === "failed") {
      sessionStorage.removeItem(storageKey);
      sessionStorage.removeItem(queueStorageKey);
      setOutOfHeartsModal(true);
      return;
    }

    const [, ...rest] = queue;
    const nextQueue = feedback.is_correct ? rest : [...rest, currentExercise];

    setFeedback(null);
    setCurrentAnswer(null);
    attemptKeyRef.current = null;

    if (nextQueue.length === 0) {
      try {
        const result = await api.completeSession(sessionId, timed);
        sessionStorage.removeItem(storageKey);
        sessionStorage.removeItem(queueStorageKey);
        playCelebrationFanfare(soundEnabled);
        setCompletion(result);
        void queryClient.invalidateQueries({ queryKey: ["me"] });
        void queryClient.invalidateQueries({ queryKey: ["path"] });
        void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
        void queryClient.invalidateQueries({ queryKey: ["profile"] });
      } catch (err) {
        pushToast(err instanceof Error ? err.message : "Could not complete lesson", "red");
      }
    } else {
      sessionStorage.setItem(queueStorageKey, JSON.stringify(nextQueue.map((e) => e.id)));
      setQueue(nextQueue);
    }
  }, [
    currentExercise,
    feedback,
    pushToast,
    queryClient,
    queue,
    queueStorageKey,
    sessionId,
    soundEnabled,
    storageKey,
    timed,
  ]);

  const handleSkip = () => {
    if (!currentExercise || feedback) return;
    const [, ...rest] = queue;
    const nextQueue = [...rest, currentExercise];
    setCurrentAnswer(null);
    attemptKeyRef.current = null;
    sessionStorage.setItem(queueStorageKey, JSON.stringify(nextQueue.map((e) => e.id)));
    setQueue(nextQueue);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !completion && !outOfHeartsModal) {
        setQuitConfirmOpen(true);
      } else if (e.key === "Enter" && !e.shiftKey) {
        if (feedback) {
          e.preventDefault();
          void handleContinue();
        } else if (currentAnswer && !submitting) {
          e.preventDefault();
          void handleCheck();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [completion, currentAnswer, feedback, handleCheck, handleContinue, outOfHeartsModal, submitting]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[rgb(var(--color-snow))]">
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 0.9, repeat: Infinity }}>
          <DuoMascot mood="happy" size={110} />
        </motion.div>
        <p className="font-black text-sm uppercase tracking-widest text-[rgb(var(--color-wolf))]">
          Loading lesson...
        </p>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[rgb(var(--color-snow))]">
        <div className="max-w-md w-full rounded-3xl border-2 border-[rgb(var(--color-swan))] p-8 text-center">
          <DuoMascot mood="sad" size={88} className="mx-auto mb-3" />
          <h2 className="text-xl font-black mb-2">Could not open lesson</h2>
          <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mb-6">{initError}</p>
          <DuoButton variant="blue" fullWidth onClick={() => router.push("/learn")}>
            Back to Path
          </DuoButton>
        </div>
      </div>
    );
  }

  if (completion) {
    const accuracyTag = completion.accuracy_percent === 100 ? "AMAZING!" : completion.accuracy_percent >= 80 ? "GREAT!" : "NICE!";
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[rgb(var(--color-snow))] overflow-hidden">
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="max-w-xl w-full text-center relative">
            <div className="pointer-events-none absolute inset-x-0 top-12 flex justify-center">
              {CONFETTI_PIECES.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                  animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15, rotate: p.rotate }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  className="absolute w-3.5 h-3.5 rounded-sm"
                  style={{ backgroundColor: p.color }}
                />
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", bounce: 0.45 }}
              className="flex justify-center mb-4"
            >
              <DuoMascot mood="celebrate" size={140} />
            </motion.div>

            <h1 className="text-3xl sm:text-4xl font-black text-[#FFC700] mb-2">
              {mode === "practice" ? "Heart Restored!" : "Lesson Complete!"}
            </h1>
            <p className="text-[rgb(var(--color-wolf))] font-bold mb-8">
              {lessonTitle} •{" "}
              {completion.daily_goal_met
                ? "Daily XP Goal Reached!"
                : `${completion.daily_xp_earned}/${completion.daily_xp_goal} Daily XP`}
            </p>

            {/* Authentic Duolingo 3-card Celebration Grid */}
            <div className="grid grid-cols-3 gap-3.5 mb-6 max-w-lg mx-auto">
              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl border-2 border-[#FFC700] bg-[#FFC700] p-0.5"
              >
                <p className="text-[11px] font-black uppercase text-[#3C3C3C] py-1 tracking-wider">Total XP</p>
                <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[#FFC700] flex items-center justify-center gap-1.5">
                  <LightningBoltIcon className="w-6 h-6" />
                  <AnimatedXpCounter target={completion.xp_earned} />
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="rounded-2xl border-2 border-[#58CC02] bg-[#58CC02] p-0.5"
              >
                <p className="text-[11px] font-black uppercase text-white py-1 tracking-wider">{accuracyTag}</p>
                <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[#58CC02] flex items-center justify-center gap-1.5">
                  <TargetBullseyeIcon className="w-6 h-6" />
                  <span>{completion.accuracy_percent}%</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="rounded-2xl border-2 border-[#FF9600] bg-[#FF9600] p-0.5"
              >
                <p className="text-[11px] font-black uppercase text-white py-1 tracking-wider">Streak</p>
                <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[#FF9600] flex items-center justify-center gap-1.5">
                  <StreakFlameIcon active className="w-5 h-6" />
                  <span>{completion.new_streak}</span>
                </div>
              </motion.div>
            </div>

            {completion.newly_unlocked_achievements.length > 0 && (
              <div className="max-w-lg mx-auto rounded-2xl border-2 border-[#CE82FF] bg-[#F8EEFF] dark:bg-[#2C213D] p-3.5 text-sm font-extrabold text-[#9333EA] dark:text-[#D8B4FE]">
                Badge Unlocked: {completion.newly_unlocked_achievements.join(", ")}
              </div>
            )}
          </div>
        </div>

        {/* Authentic 140px Footer Bar with REVIEW LESSON + CONTINUE */}
        <footer className="border-t-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-8 min-h-[120px] sm:min-h-[140px] py-4 flex items-center justify-between gap-4">
            <DuoButton variant="outline" onClick={() => setReviewOpen(true)} className="px-5">
              REVIEW LESSON
            </DuoButton>
            <DuoButton variant="green" onClick={() => router.push("/learn")} className="w-[160px]">
              CONTINUE
            </DuoButton>
          </div>
        </footer>

        {/* Review Lesson Modal */}
        <AnimatePresence>
          {reviewOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
              onClick={() => setReviewOpen(false)}
            >
              <div
                className="w-full max-w-lg rounded-3xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 shadow-2xl max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black text-[rgb(var(--color-black-text))]">
                    Review Lesson ({allExercises.length} exercises)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setReviewOpen(false)}
                    className="p-2 rounded-xl hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-2.5">
                  {reviewLog.map((item, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl border-2 p-3.5 ${
                        item.correct
                          ? "border-[#58CC02] bg-[rgb(var(--color-sea-sponge))]"
                          : "border-[#FF4B4B] bg-[rgb(var(--color-walking-fish))]"
                      }`}
                    >
                      <p className="text-sm font-extrabold text-[rgb(var(--color-black-text))]">{item.prompt}</p>
                      <p className="text-xs font-bold text-[rgb(var(--color-eel))] mt-0.5">{item.solution}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[rgb(var(--color-snow))]">
      {/* Top Progress Header */}
      <header className="max-w-[1000px] w-full mx-auto px-4 sm:px-8 pt-6 pb-3 flex items-center gap-4">
        <button
          type="button"
          onClick={() => setQuitConfirmOpen(true)}
          aria-label="Quit lesson"
          className="p-2 -ml-2 rounded-xl text-[rgb(var(--color-hare))] hover:text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] cursor-pointer"
        >
          <X className="w-6 h-6" strokeWidth={2.8} />
        </button>

        {/* 16px Progress Bar with 3px Inner Shine & Combo Color Shift */}
        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="relative flex-1 h-4 rounded-full bg-[rgb(var(--color-swan))] overflow-hidden"
        >
          <motion.div
            animate={{ width: `${Math.max(progressPct, 4)}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className={`h-full rounded-full relative transition-colors duration-300 ${
              comboCount >= 3 ? "bg-[#FFC700]" : "bg-[rgb(var(--color-owl))]"
            }`}
          >
            <div className="absolute top-[3px] left-2 right-2 h-[3px] rounded-full bg-white/35" />
          </motion.div>
        </div>

        {comboCount >= 3 && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-[#FFF4CC] text-[#B45309] font-black text-xs uppercase tracking-wider shrink-0"
          >
            {comboCount}x Streak
          </motion.span>
        )}

        {mode === "practice" ? (
          <div className="flex items-center gap-2 shrink-0">
            {secondsLeft !== null && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-black text-xs ${
                  secondsLeft <= 10
                    ? "bg-[#FFE4E6] text-[#EA2B2B] animate-pulse"
                    : "bg-[#FFF4CC] text-[#B45309]"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{secondsLeft}s</span>
              </span>
            )}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#EBF8FF] text-[#1899D6] font-extrabold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Practice</span>
            </div>
          </div>
        ) : (
          <motion.div
            key={hearts}
            initial={{ scale: 1.25, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 16 }}
            className="flex items-center gap-1.5 shrink-0"
          >
            <HeartIcon filled={hearts > 0} className="w-7 h-7" />
            <span className="font-black text-base text-[rgb(var(--color-cardinal))]">{hearts}</span>
          </motion.div>
        )}
      </header>

      {/* Main Centered Exercise Stage */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-6">
        <div className="w-full max-w-[600px]">
          <AnimatePresence mode="wait">
            {currentExercise && (
              <motion.div
                key={`${currentExercise.id}-${queue.length}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.16 }}
              >
                <ExerciseRenderer
                  exercise={currentExercise}
                  value={currentAnswer}
                  onChange={setCurrentAnswer}
                  onSubmitShortcut={() => void handleCheck()}
                  disabled={Boolean(feedback) || submitting}
                  soundEnabled={soundEnabled}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom 140px Action / Feedback Bar */}
      <footer
        className={`border-t-2 transition-colors ${
          feedback?.is_correct
            ? "bg-[rgb(var(--color-sea-sponge))] border-transparent"
            : feedback && !feedback.is_correct
            ? "bg-[rgb(var(--color-walking-fish))] border-transparent"
            : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))]"
        }`}
      >
        <div className="max-w-[1000px] mx-auto px-4 sm:px-8 min-h-[120px] sm:min-h-[140px] py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          {feedback ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 w-full sm:w-auto"
              >
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 bg-[rgb(var(--color-snow))] ${
                    feedback.is_correct ? "text-[rgb(var(--color-tree-frog))]" : "text-[rgb(var(--color-fire-ant))]"
                  }`}
                >
                  {feedback.is_correct ? <Check className="w-9 h-9" strokeWidth={3.5} /> : <X className="w-9 h-9" strokeWidth={3.5} />}
                </div>
                <div>
                  <h2
                    className={`text-xl sm:text-2xl font-black ${
                      feedback.is_correct
                        ? "text-[rgb(var(--color-tree-frog))]"
                        : "text-[rgb(var(--color-fire-ant))]"
                    }`}
                  >
                    {feedback.is_correct ? feedback.feedback_message : "Correct solution:"}
                  </h2>
                  {!feedback.is_correct ? (
                    <p className="font-bold text-base text-[rgb(var(--color-fire-ant))]">{feedback.correct_display}</p>
                  ) : (
                    feedback.feedback_message.includes(":") && (
                      <p className="font-bold text-xs text-[rgb(var(--color-tree-frog))]">{feedback.correct_display}</p>
                    )
                  )}
                </div>
              </motion.div>

              <DuoButton
                variant={feedback.is_correct ? "green" : "red"}
                onClick={() => void handleContinue()}
                className="w-full sm:w-[160px]"
              >
                {feedback.is_correct ? "CONTINUE" : "GOT IT"}
              </DuoButton>
            </>
          ) : (
            <>
              <DuoButton variant="outline" onClick={handleSkip} className="w-full sm:w-[150px] order-2 sm:order-1">
                SKIP
              </DuoButton>
              <DuoButton
                variant="green"
                disabled={!currentAnswer || submitting}
                onClick={() => void handleCheck()}
                className="w-full sm:w-[150px] order-1 sm:order-2"
              >
                {submitting ? "CHECKING..." : "CHECK"}
              </DuoButton>
            </>
          )}
        </div>
      </footer>

      {/* Quit Confirmation Modal */}
      <AnimatePresence>
        {quitConfirmOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          >
            <div className="max-w-sm w-full rounded-3xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 text-center shadow-2xl">
              <DuoMascot mood="sad" size={84} className="mx-auto mb-3" />
              <h3 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-2">
                Wait, don&apos;t go!
              </h3>
              <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mb-6">
                You&apos;ll lose your progress for this lesson if you quit now.
              </p>
              <div className="flex flex-col gap-3">
                <DuoButton variant="blue" fullWidth onClick={() => setQuitConfirmOpen(false)}>
                  Keep Learning
                </DuoButton>
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.removeItem(storageKey);
                    sessionStorage.removeItem(queueStorageKey);
                    router.push("/learn");
                  }}
                  className="py-2 font-extrabold text-sm uppercase tracking-wider text-[rgb(var(--color-cardinal))] hover:underline cursor-pointer"
                >
                  End Session
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <OutOfHeartsModal
        open={outOfHeartsModal}
        onClose={() => {
          setOutOfHeartsModal(false);
          router.push("/learn");
        }}
      />
    </div>
  );
}
