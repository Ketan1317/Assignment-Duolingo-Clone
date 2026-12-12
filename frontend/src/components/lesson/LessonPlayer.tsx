"use client";

import { useRouter } from "next/navigation";
import { Check, Clock, Flag, RotateCcw, ShieldCheck, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";

import {
  DuoMascot,
  HeartIcon,
  LightningBoltIcon,
  StreakFlameIcon,
  TargetBullseyeIcon,
} from "@/components/icons/DuoIcons";
import { OutOfHeartsModal } from "@/components/modals/OutOfHeartsModal";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useMeQuery } from "@/features/gamification/hooks";
import { lessonApi } from "@/features/lesson/api";
import { ExerciseRegistry } from "@/features/lesson/components/ExerciseRegistry";
import { useLessonMutations } from "@/features/lesson/hooks";
import { createInitialLessonState, lessonReducer } from "@/features/lesson/lessonReducer";
import type { Exercise } from "@/features/lesson/types";
import { ApiError } from "@/lib/api-error";
import { triggerCelebration } from "@/lib/confetti";
import { playCelebrationFanfare, playCorrectChime, playWrongTone } from "@/lib/sound";
import { useUiStore } from "@/stores/uiStore";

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
  legendary = false,
}: {
  mode: "standard" | "practice" | "listening";
  lessonId?: number;
  timed?: boolean;
  legendary?: boolean;
}) {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);

  const { data: me } = useMeQuery();
  const soundEnabled = me?.sound_enabled ?? true;
  const { submitAnswer, completeAttempt } = useLessonMutations();

  const finishAttempt = completeAttempt.mutateAsync;
  const listening = mode === "listening";
  const returnPath = listening ? "/sounds" : mode === "practice" ? "/practice" : "/learn";
  const storageKey = listening
    ? "duo_active_listening_session"
    : mode === "practice"
      ? timed
        ? "duo_active_timed_practice_session"
        : "duo_active_practice_session"
      : `duo_active_lesson_${lessonId}${legendary ? "_legendary" : ""}`;
  const deadlineRef = useRef<number | null>(null);
  const queueStorageKey = `${storageKey}_queue`;

  const [state, dispatch] = useReducer(lessonReducer, timed, createInitialLessonState);
  const attemptKeyRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    async function init() {
      dispatch({ type: "INIT_START", timed });
      try {
        const existingId = sessionStorage.getItem(storageKey);
        if (existingId) {
          try {
            const resumed = await lessonApi.resumeAttempt(existingId);
            if (resumed.status === "in_progress" || resumed.status === "completed") {
              const doneSet = new Set(resumed.completed_exercise_ids);
              const remaining = resumed.exercises.filter((ex) => !doneSet.has(ex.id));
              if (remaining.length === 0 && resumed.exercises.length > 0) {
                // Refresh after the last answer must finish the existing attempt.
                const completion = await finishAttempt({ attemptId: existingId });
                sessionStorage.removeItem(storageKey);
                sessionStorage.removeItem(queueStorageKey);
                dispatch({
                  type: "COMPLETE_SUCCESS",
                  completion,
                  lessonTitle: resumed.lesson_title,
                });
                return;
              }
              if (remaining.length > 0) {
                deadlineRef.current =
                  resumed.time_limit_seconds == null
                    ? null
                    : performance.now() + resumed.time_limit_seconds * 1000;
                let orderedRemaining = remaining;
                try {
                  const savedOrder = JSON.parse(
                    sessionStorage.getItem(queueStorageKey) ?? "[]",
                  ) as number[];
                  if (Array.isArray(savedOrder) && savedOrder.length > 0) {
                    const remainingById = new Map(remaining.map((ex) => [ex.id, ex]));
                    const fromSaved = savedOrder
                      .map((id) => remainingById.get(id))
                      .filter((x): x is Exercise => Boolean(x));
                    const missing = remaining.filter((ex) => !savedOrder.includes(ex.id));
                    orderedRemaining = [...fromSaved, ...missing];
                  }
                } catch {
                  // fallback to remaining order
                }
                dispatch({
                  type: "INIT_SUCCESS",
                  payload: {
                    sessionId: resumed.session_id,
                    lessonTitle: resumed.lesson_title,
                    lessonType: resumed.lesson_type,

                    queue: orderedRemaining,
                    totalUnique: resumed.exercises.length,
                    completedUniqueIds: resumed.completed_exercise_ids,
                    hearts: resumed.hearts,
                    timeLimitSeconds: resumed.time_limit_seconds,
                  },
                });
                return;
              }
            }
          } catch (error) {
            if (!(
              error instanceof ApiError &&
              (error.status === 404 || error.code === "INVALID_REQUEST_INPUT")
            ))
              throw error;
            sessionStorage.removeItem(storageKey);
          }
        }

        const started =
          mode === "listening"
            ? await lessonApi.startListening()
            : mode === "practice"
              ? await lessonApi.startPractice(timed)
              : await lessonApi.startLesson(lessonId!, legendary);

        deadlineRef.current =
          started.time_limit_seconds == null
            ? null
            : performance.now() + started.time_limit_seconds * 1000;
        sessionStorage.setItem(storageKey, started.session_id);
        sessionStorage.setItem(queueStorageKey, JSON.stringify(started.exercises.map((e) => e.id)));

        dispatch({
          type: "INIT_SUCCESS",
          payload: {
            sessionId: started.session_id,
            lessonTitle: started.lesson_title,
            lessonType: started.lesson_type,

            queue: started.exercises,
            totalUnique: started.exercises.length,
            completedUniqueIds: [],
            hearts: started.hearts,
            timeLimitSeconds: started.time_limit_seconds,
          },
        });
      } catch (err) {
        if (timed && err instanceof ApiError && err.code === "ATTEMPT_NOT_ACTIVE") {
          dispatch({ type: "EXPIRED" });
          return;
        }
        if (err instanceof ApiError && err.code === "OUT_OF_HEARTS") {
          dispatch({ type: "INIT_OUT_OF_HEARTS" });
        } else {
          dispatch({
            type: "INIT_ERROR",
            message: err instanceof Error ? err.message : "Failed to start lesson",
          });
        }
      }
    }

    void init();
  }, [finishAttempt, legendary, lessonId, mode, queueStorageKey, storageKey, timed]);

  useEffect(() => {
    if (
      !timed ||
      state.phase === "loading" ||
      state.phase === "finished" ||
      state.phase === "out_of_hearts" ||
      state.timeExpired
    ) {
      return;
    }
    const updateTimer = () => {
      if (deadlineRef.current !== null) {
        const seconds = Math.max(0, Math.ceil((deadlineRef.current - performance.now()) / 1000));
        dispatch({ type: "TICK_TIMER", seconds });
      }
    };
    const id = setInterval(updateTimer, 200);
    document.addEventListener("visibilitychange", updateTimer);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", updateTimer);
    };
  }, [state.phase, state.timeExpired, timed]);

  useEffect(() => {
    if (state.timeExpired) {
      sessionStorage.removeItem(storageKey);
      sessionStorage.removeItem(queueStorageKey);
    }
  }, [state.timeExpired, storageKey, queueStorageKey]);

  const currentExercise = state.queue[0] ?? null;
  const progressPct =
    state.totalUnique > 0
      ? Math.round((state.completedUniqueIds.length / state.totalUnique) * 100)
      : 0;

  const handleCheck = useCallback(async () => {
    if (
      !state.sessionId ||
      !currentExercise ||
      !state.currentAnswer ||
      state.phase !== "answering"
    ) {
      return;
    }
    dispatch({ type: "SUBMIT_START" });
    if (!attemptKeyRef.current) {
      attemptKeyRef.current = crypto.randomUUID();
    }
    try {
      const res = await submitAnswer.mutateAsync({
        attemptId: state.sessionId,
        exerciseId: currentExercise.id,
        answer: state.currentAnswer,
        idempotencyKey: attemptKeyRef.current,
      });
      if (res.is_correct) {
        playCorrectChime(soundEnabled);
      } else {
        playWrongTone(soundEnabled);
      }
      dispatch({ type: "SUBMIT_SUCCESS", response: res, currentExercise });
    } catch (err) {
      if (timed && err instanceof ApiError && err.code === "ATTEMPT_NOT_ACTIVE") {
        dispatch({ type: "EXPIRED" });
        return;
      }
      dispatch({ type: "SUBMIT_ERROR" });
      pushToast(err instanceof Error ? err.message : "Network error checking answer", "red");
    }
  }, [
    currentExercise,
    pushToast,
    soundEnabled,
    state.currentAnswer,
    state.phase,
    state.sessionId,
    submitAnswer,
    timed,
  ]);

  const handleContinue = useCallback(async () => {
    if (state.phase !== "feedback" || !state.feedback || !currentExercise || !state.sessionId) {
      return;
    }

    if (state.feedback.session_status === "failed") {
      sessionStorage.removeItem(storageKey);
      sessionStorage.removeItem(queueStorageKey);
      dispatch({ type: "CONTINUE_NEXT" });
      return;
    }

    const [, ...rest] = state.queue;
    const nextQueue = state.feedback.is_correct ? rest : [...rest, currentExercise];
    attemptKeyRef.current = null;

    if (nextQueue.length === 0) {
      dispatch({ type: "COMPLETE_START" });
      try {
        const result = await completeAttempt.mutateAsync({
          attemptId: state.sessionId,
        });
        sessionStorage.removeItem(storageKey);
        sessionStorage.removeItem(queueStorageKey);
        playCelebrationFanfare(soundEnabled);
        dispatch({ type: "COMPLETE_SUCCESS", completion: result });
      } catch (err) {
        if (timed && err instanceof ApiError && err.code === "ATTEMPT_NOT_ACTIVE") {
          dispatch({ type: "EXPIRED" });
          return;
        }
        const isOut = err instanceof ApiError && err.code === "OUT_OF_HEARTS";
        dispatch({ type: "COMPLETE_ERROR", isOutOfHearts: isOut });
        pushToast(err instanceof Error ? err.message : "Could not complete lesson", "red");
      }
    } else {
      sessionStorage.setItem(queueStorageKey, JSON.stringify(nextQueue.map((e) => e.id)));
      dispatch({ type: "CONTINUE_NEXT" });
    }
  }, [
    completeAttempt,
    currentExercise,
    pushToast,
    queueStorageKey,
    soundEnabled,
    state.feedback,
    state.phase,
    state.queue,
    state.sessionId,
    storageKey,
    timed,
  ]);

  const handleSkip = useCallback(() => {
    if (state.phase !== "answering" || !currentExercise) return;
    const [, ...rest] = state.queue;
    const nextQueue = [...rest, currentExercise];
    attemptKeyRef.current = null;
    sessionStorage.setItem(queueStorageKey, JSON.stringify(nextQueue.map((e) => e.id)));
    dispatch({ type: "SKIP_EXERCISE" });
  }, [currentExercise, queueStorageKey, state.phase, state.queue]);

  const handleSkipSpeaking = useCallback(async () => {
    if (state.phase !== "answering" || !currentExercise || !state.sessionId) return;
    try {
      await lessonApi.skipSpeaking(state.sessionId, currentExercise.id);
      const nextQueue = state.queue.filter((ex) => ex.id !== currentExercise.id);
      sessionStorage.setItem(queueStorageKey, JSON.stringify(nextQueue.map((e) => e.id)));
      attemptKeyRef.current = null;
      dispatch({ type: "SKIP_SPEAKING_SUCCESS", exerciseId: currentExercise.id });
      pushToast("Speaking exercise skipped for now.", "blue");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Could not skip speaking right now", "red");
    }
  }, [currentExercise, pushToast, queueStorageKey, state.phase, state.queue, state.sessionId]);

  useEffect(() => {
    if (state.phase !== "finished" || !state.completion) return;
    const comp = state.completion;
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    if (state.lessonType === "legendary") {
      triggerCelebration("legendaryComplete", `legendary-${comp.session_id}`);
    } else if (comp.accuracy_percent === 100) {
      triggerCelebration("perfectScore", `perfect-${comp.session_id}`);
    } else {
      triggerCelebration("lessonComplete", `lesson-${comp.session_id}`);
    }

    if (comp.newly_unlocked_achievements.length > 0) {
      timers.push(
        setTimeout(() => {
          triggerCelebration(
            "achievementUnlock",
            `ach-${comp.session_id}-${comp.newly_unlocked_achievements.join(",")}`,
          );
        }, 380),
      );
    }
    if (comp.streak_incremented) {
      timers.push(
        setTimeout(() => {
          triggerCelebration("streakMilestone", `streak-${comp.session_id}-${comp.new_streak}`);
        }, 560),
      );
    }
    if (comp.daily_goal_met) {
      timers.push(
        setTimeout(() => {
          triggerCelebration("dailyGoalComplete", `daily-${comp.session_id}`);
        }, 720),
      );
    }

    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, [state.phase, state.completion, state.lessonType]);

  useEffect(() => {
    if (state.quitConfirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && state.phase !== "finished" && state.phase !== "out_of_hearts") {
        dispatch({ type: "SET_QUIT_CONFIRM", open: true });
      } else if (e.key === "Enter" && !e.shiftKey) {
        if (state.phase === "review_intro") {
          e.preventDefault();
          dispatch({ type: "START_MISTAKE_REVIEW" });
        } else if (state.phase === "feedback") {
          e.preventDefault();
          void handleContinue();
        } else if (state.phase === "answering" && state.currentAnswer) {
          e.preventDefault();
          void handleCheck();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleCheck, handleContinue, state.currentAnswer, state.phase, state.quitConfirmOpen]);

  if (state.phase === "loading") {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 bg-[rgb(var(--color-snow))]">
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 0.9, repeat: Infinity }}>
          <DuoMascot mood="happy" size={110} />
        </motion.div>
        <p className="font-black text-sm uppercase tracking-widest text-[rgb(var(--color-wolf))]">
          Loading lesson...
        </p>
      </div>
    );
  }

  if (state.initError) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6 bg-[rgb(var(--color-snow))]">
        <div className="max-w-md w-full rounded-3xl border-2 border-[rgb(var(--color-swan))] p-8 text-center">
          <DuoMascot mood="sad" size={88} className="mx-auto mb-3" />
          <h2 className="text-xl font-black mb-2">Could not open lesson</h2>
          <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mb-6">
            {state.initError}
          </p>
          <Button variant="blue" fullWidth onClick={() => router.push(returnPath)}>
            {listening ? "Back to Sounds" : "Back to Path"}
          </Button>
        </div>
      </div>
    );
  }

  if (state.phase === "legendary_failed") {
    return (
      <main className="min-h-dvh grid place-items-center p-6">
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-black">Legendary challenge ended</h1>
          <p>A Legendary run requires every answer to be correct. Your hearts are safe.</p>
          <Button fullWidth variant="blue" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <Button fullWidth variant="outline" onClick={() => router.push("/learn")}>
            Back to path
          </Button>
        </div>
      </main>
    );
  }

  if (state.timeExpired && state.phase !== "finished") {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6 bg-[rgb(var(--color-snow))]">
        <div className="max-w-md w-full rounded-3xl border-2 border-[rgb(var(--color-swan))] p-8 text-center">
          <DuoMascot mood="sad" size={88} className="mx-auto mb-3" />
          <h2 className="text-2xl font-black mb-2">Time&apos;s up!</h2>
          <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mb-6">
            The 60-second Timed XP Blitz ended before completion. Jump back in and try again!
          </p>
          <div className="flex flex-col gap-3">
            <Button
              variant="blue"
              fullWidth
              onClick={() => {
                sessionStorage.removeItem(storageKey);
                sessionStorage.removeItem(queueStorageKey);
                window.location.reload();
              }}
            >
              Try Again
            </Button>
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                sessionStorage.removeItem(storageKey);
                sessionStorage.removeItem(queueStorageKey);
                router.push("/practice");
              }}
            >
              Back to Practice
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === "finished" && state.completion) {
    const completion = state.completion;
    let completionTitle = "Lesson Complete!";
    if (listening) completionTitle = "Listening Challenge Complete!";
    else if (legendary) completionTitle = "Legendary Earned!";
    else if (timed) completionTitle = "XP Blitz Complete!";
    else if (mode === "practice") {
      completionTitle = completion.hearts_restored > 0 ? "Heart Restored!" : "Practice Complete!";
    }
    const accuracyTag =
      completion.accuracy_percent === 100
        ? "AMAZING!"
        : completion.accuracy_percent >= 80
          ? "GREAT!"
          : "NICE!";

    return (
      <div className="min-h-dvh flex flex-col justify-between bg-[rgb(var(--color-snow))] overflow-hidden">
        <div className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="max-w-xl w-full text-center relative">
            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", bounce: 0.45 }}
              className="flex justify-center mb-4"
            >
              <DuoMascot mood="celebrate" size={140} />
            </motion.div>

            <h1 className="text-3xl sm:text-4xl font-black text-[rgb(var(--color-bee))] mb-2">
              {completionTitle}
            </h1>
            <p className="text-[rgb(var(--color-wolf))] font-bold mb-8">
              {state.lessonTitle} •{" "}
              {completion.daily_goal_met
                ? "Daily XP Goal Reached!"
                : `${completion.daily_xp_earned}/${completion.daily_xp_goal} Daily XP`}
            </p>

            <div className="grid grid-cols-3 gap-3.5 mb-6 max-w-lg mx-auto">
              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl border-2 border-[rgb(var(--color-bee))] bg-[rgb(var(--color-bee))] p-0.5"
              >
                <p className="text-[11px] font-black uppercase text-[#3C3C3C] py-1 tracking-wider">
                  Total XP
                </p>
                <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[rgb(var(--color-bee))] flex items-center justify-center gap-1.5">
                  <LightningBoltIcon className="w-6 h-6" />
                  <AnimatedXpCounter target={completion.xp_earned} />
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="rounded-2xl border-2 border-[rgb(var(--color-owl))] bg-[rgb(var(--color-owl))] p-0.5"
              >
                <p className="text-[11px] font-black uppercase text-white py-1 tracking-wider">
                  {accuracyTag}
                </p>
                <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[rgb(var(--color-owl))] flex items-center justify-center gap-1.5">
                  <TargetBullseyeIcon className="w-6 h-6" />
                  <span>{completion.accuracy_percent}%</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="rounded-2xl border-2 border-[rgb(var(--color-fox))] bg-[rgb(var(--color-fox))] p-0.5"
              >
                <p className="text-[11px] font-black uppercase text-white py-1 tracking-wider">
                  Streak
                </p>
                <div className="rounded-[13px] bg-[rgb(var(--color-snow))] py-3.5 font-black text-xl text-[rgb(var(--color-fox))] flex items-center justify-center gap-1.5">
                  <StreakFlameIcon active className="w-5 h-6" />
                  <span>{completion.new_streak}</span>
                </div>
              </motion.div>
            </div>

            {completion.newly_unlocked_achievements.length > 0 && (
              <div className="max-w-lg mx-auto rounded-2xl border-2 border-[rgb(var(--color-beetle))] bg-[#F8EEFF] dark:bg-[#2C213D] p-3.5 text-sm font-extrabold text-[#9333EA] dark:text-[#D8B4FE]">
                Badge Unlocked: {completion.newly_unlocked_achievements.join(", ")}
              </div>
            )}
          </div>
        </div>

        <footer className="border-t-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-8 min-h-[120px] sm:min-h-[140px] py-4 flex items-center justify-between gap-4">
            <Button
              variant="outline"
              disabled={state.reviewLog.length === 0}
              onClick={() => dispatch({ type: "SET_REVIEW_OPEN", open: true })}
              className="px-5"
            >
              REVIEW LESSON
            </Button>
            <Button
              variant="green"
              onClick={() => router.push(listening ? returnPath : "/learn")}
              className="w-[160px]"
            >
              CONTINUE
            </Button>
          </div>
        </footer>

        <Modal
          open={state.reviewOpen}
          onClose={() => dispatch({ type: "SET_REVIEW_OPEN", open: false })}
          maxWidthClassName="max-w-lg max-h-[80vh] overflow-y-auto"
          ariaLabel="Review Lesson"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-[rgb(var(--color-black-text))]">
              Review Lesson ({state.reviewLog.length} answers)
            </h2>
            <button
              type="button"
              onClick={() => dispatch({ type: "SET_REVIEW_OPEN", open: false })}
              className="p-2 rounded-xl hover:bg-[rgb(var(--color-polar))] text-[rgb(var(--color-wolf))] cursor-pointer"
              aria-label="Close review"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {state.reviewLog.map((item, i) => (
              <div
                key={i}
                className={`rounded-2xl border-2 p-3.5 ${
                  item.correct
                    ? "border-[rgb(var(--color-owl))] bg-[rgb(var(--color-sea-sponge))]"
                    : "border-[rgb(var(--color-cardinal))] bg-[rgb(var(--color-walking-fish))]"
                }`}
              >
                <p className="text-sm font-extrabold text-[rgb(var(--color-black-text))]">
                  {item.prompt}
                </p>
                <p className="text-xs font-bold text-[rgb(var(--color-eel))] mt-0.5">
                  {item.solution}
                </p>
              </div>
            ))}
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col justify-between bg-[rgb(var(--color-snow))]">
      <header className="max-w-[1000px] w-full mx-auto px-4 sm:px-8 pt-6 pb-3 flex items-center gap-4">
        <button
          type="button"
          onClick={() => dispatch({ type: "SET_QUIT_CONFIRM", open: true })}
          aria-label="Quit lesson"
          className="p-2 -ml-2 rounded-xl text-[rgb(var(--color-hare))] hover:text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] cursor-pointer"
        >
          <X className="w-6 h-6" strokeWidth={2.8} />
        </button>

        <div className="flex-1">
          <ProgressBar
            percent={Math.max(progressPct, 4)}
            barColor={state.comboCount >= 3 ? "rgb(var(--color-bee))" : "rgb(var(--color-owl))"}
            ariaLabel="Lesson progress"
          />
        </div>

        {state.comboCount >= 3 && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-[#FFF4CC] text-[#B45309] font-black text-xs uppercase tracking-wider shrink-0"
          >
            {state.comboCount}x Streak
          </motion.span>
        )}

        {mode !== "standard" ? (
          <div className="flex items-center gap-2 shrink-0">
            {state.secondsLeft !== null && (
              <span
                role="timer"
                aria-label="Time remaining"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl font-black text-xs ${
                  state.secondsLeft <= 10
                    ? "bg-[rgb(var(--color-walking-fish))] text-[rgb(var(--color-cardinal))] motion-safe:animate-pulse"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <motion.span
                  key={state.secondsLeft}
                  initial={{ opacity: 0.65 }}
                  animate={{ opacity: 1 }}
                >
                  {state.secondsLeft}s
                </motion.span>
              </span>
            )}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#EBF8FF] text-[#1899D6] font-extrabold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Practice</span>
            </div>
          </div>
        ) : (
          <motion.div
            key={state.hearts}
            initial={{ scale: 1.25, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 16 }}
            className="flex items-center gap-1.5 shrink-0"
          >
            <HeartIcon filled={state.hearts > 0} className="w-7 h-7" />
            <span className="font-black text-base text-[rgb(var(--color-cardinal))]">
              {state.hearts}
            </span>
          </motion.div>
        )}
      </header>

      <main
        className={`flex-1 flex ${
          state.phase === "review_intro" ? "items-end pb-0" : "items-center py-6"
        } justify-center px-4 sm:px-8`}
      >
        <div className="w-full max-w-[660px]">
          {state.phase === "review_intro" ? (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-end justify-center gap-4 pt-12"
            >
              <div className="overflow-hidden h-[88px] shrink-0">
                <DuoMascot mood="happy" size={114} />
              </div>
              <div className="mb-7 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] px-5 py-3.5 shadow-sm">
                <p className="text-[16px] font-extrabold text-[rgb(var(--color-black-text))]">
                  Let&apos;s review the exercises you missed!
                </p>
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              {currentExercise && (
                <motion.div
                  key={state.exerciseStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.16 }}
                >
                  {state.mistakeExerciseIds.includes(currentExercise.id) && (
                    <div className="inline-flex items-center gap-2 mb-2.5">
                      <span className="w-6 h-6 rounded-full bg-[rgb(var(--color-fox))] text-white flex items-center justify-center">
                        <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.8} />
                      </span>
                      <span className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-fox))]">
                        Previous Mistake
                      </span>
                    </div>
                  )}
                  <ExerciseRegistry
                    exercise={currentExercise}
                    listening={listening}
                    sessionId={state.sessionId}
                    value={state.currentAnswer}
                    onChange={(answer) => dispatch({ type: "SET_ANSWER", answer })}
                    onSubmitShortcut={() => void handleCheck()}
                    onSkipSpeaking={() => void handleSkipSpeaking()}
                    disabled={state.quitConfirmOpen || state.phase !== "answering"}
                    soundEnabled={soundEnabled}
                    isPreviousMistake={state.mistakeExerciseIds.includes(currentExercise.id)}
                    feedbackStatus={
                      state.feedback ? (state.feedback.is_correct ? "correct" : "incorrect") : null
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </main>

      <motion.footer
        initial={false}
        animate={{ y: state.feedback ? [18, 0] : 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className={`border-t-2 transition-colors ${
          state.feedback?.is_correct
            ? "bg-[rgb(var(--color-sea-sponge))] border-transparent"
            : state.feedback && !state.feedback.is_correct
              ? "bg-[rgb(var(--color-walking-fish))] border-transparent"
              : "bg-[rgb(var(--color-snow))] border-[rgb(var(--color-swan))]"
        }`}
      >
        <div className="max-w-[1000px] mx-auto px-4 sm:px-8 min-h-[120px] sm:min-h-[140px] py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          {state.feedback ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 w-full sm:w-auto"
              >
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 bg-[rgb(var(--color-snow))] ${
                    state.feedback.is_correct
                      ? "text-[rgb(var(--color-tree-frog))]"
                      : "text-[rgb(var(--color-fire-ant))]"
                  }`}
                >
                  {state.feedback.is_correct ? (
                    <Check className="w-9 h-9" strokeWidth={3.5} />
                  ) : (
                    <X className="w-9 h-9" strokeWidth={3.5} />
                  )}
                </div>
                <div>
                  <h2
                    className={`text-xl sm:text-2xl font-black ${
                      state.feedback.is_correct
                        ? "text-[rgb(var(--color-tree-frog))]"
                        : "text-[rgb(var(--color-fire-ant))]"
                    }`}
                  >
                    {state.feedback.is_correct
                      ? state.feedback.feedback_message
                      : "Correct solution:"}
                  </h2>
                  {!state.feedback.is_correct ? (
                    <p className="font-bold text-base text-[rgb(var(--color-fire-ant))]">
                      {state.feedback.correct_display}
                    </p>
                  ) : (
                    state.feedback.feedback_message.includes(":") && (
                      <p className="font-bold text-xs text-[rgb(var(--color-tree-frog))]">
                        {state.feedback.correct_display}
                      </p>
                    )
                  )}
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    {state.feedback.is_correct && (
                      <>
                        <button
                          type="button"
                          onClick={() => pushToast("Feedback recorded — thanks!", "blue")}
                          className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-[rgb(var(--color-tree-frog))] opacity-75 hover:opacity-100 cursor-pointer"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Too easy</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => pushToast("Feedback recorded — thanks!", "blue")}
                          className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-[rgb(var(--color-tree-frog))] opacity-75 hover:opacity-100 cursor-pointer"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span>Too difficult</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => pushToast("Report noted for this question.", "blue")}
                      className={`inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider opacity-75 hover:opacity-100 cursor-pointer ${
                        state.feedback.is_correct
                          ? "text-[rgb(var(--color-tree-frog))]"
                          : "text-[rgb(var(--color-fire-ant))]"
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Report</span>
                    </button>
                  </div>
                </div>
              </motion.div>

              <Button
                variant={state.feedback.is_correct ? "green" : "red"}
                onClick={() => void handleContinue()}
                disabled={state.phase === "completing"}
                className="w-full sm:w-[160px]"
              >
                {state.feedback.is_correct ? "CONTINUE" : "GOT IT"}
              </Button>
            </>
          ) : state.phase === "review_intro" ? (
            <div className="w-full flex justify-end">
              <Button
                variant="green"
                onClick={() => dispatch({ type: "START_MISTAKE_REVIEW" })}
                className="w-full sm:w-[160px]"
              >
                CONTINUE
              </Button>
            </div>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={handleSkip}
                disabled={state.quitConfirmOpen || state.phase !== "answering"}
                className="w-full sm:w-[150px] order-2 sm:order-1"
              >
                SKIP
              </Button>
              <Button
                variant="green"
                disabled={!state.currentAnswer || state.phase !== "answering"}
                onClick={() => void handleCheck()}
                className="w-full sm:w-[150px] order-1 sm:order-2"
              >
                {state.phase === "checking" ? "CHECKING..." : "CHECK"}
              </Button>
            </>
          )}
        </div>
      </motion.footer>

      <Modal
        open={state.quitConfirmOpen}
        onClose={() => dispatch({ type: "SET_QUIT_CONFIRM", open: false })}
        maxWidthClassName="max-w-sm text-center"
        ariaLabel="Quit Lesson Confirmation"
      >
        <DuoMascot mood="sad" size={84} className="mx-auto mb-3" />
        <h3 className="text-xl font-black text-[rgb(var(--color-black-text))] mb-2">
          Wait, don&apos;t go!
        </h3>
        <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mb-6">
          You&apos;ll lose your progress for this lesson if you quit now.
        </p>
        <div className="flex flex-col gap-3">
          <Button
            variant="blue"
            fullWidth
            onClick={() => dispatch({ type: "SET_QUIT_CONFIRM", open: false })}
          >
            Keep Learning
          </Button>
          <button
            type="button"
            onClick={async () => {
              try {
                if (state.sessionId) await lessonApi.abandonAttempt(state.sessionId);
              } catch (error) {
                pushToast(error instanceof Error ? error.message : "Could not end session.", "red");
                return;
              }
              sessionStorage.removeItem(storageKey);
              sessionStorage.removeItem(queueStorageKey);
              router.push(returnPath);
            }}
            className="py-2 font-extrabold text-sm uppercase tracking-wider text-[rgb(var(--color-cardinal))] hover:underline cursor-pointer"
          >
            End Session
          </button>
        </div>
      </Modal>

      <OutOfHeartsModal
        open={state.phase === "out_of_hearts"}
        onClose={() => {
          dispatch({ type: "CLOSE_OUT_OF_HEARTS_MODAL" });
          router.push("/learn");
        }}
      />
    </div>
  );
}
