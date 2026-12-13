import { expect, it } from "vitest";
import { createInitialLessonState, lessonReducer } from "./lessonReducer";
import { ExerciseSchema } from "./schemas";
import type { AnswerResponse } from "./types";

const first = ExerciseSchema.parse({
  id: 1,
  order_index: 1,
  exercise_type: "type_answer",
  prompt_instruction: "Translate",
  prompt_text: "cat",
  options: [],
});
const second = { ...first, id: 2, order_index: 2, prompt_text: "dog" };
function submit(correct: boolean, status: AnswerResponse["session_status"]) {
  const initial = lessonReducer(createInitialLessonState(false), {
    type: "INIT_SUCCESS",
    payload: {
      sessionId: "practice",
      lessonTitle: "Animals",

      queue: [first, second],
      totalUnique: 2,
      completedUniqueIds: [],
      hearts: status === "failed" ? 1 : 0,
    },
  });
  const checking = lessonReducer(initial, { type: "SUBMIT_START" });
  expect(checking.phase).toBe("checking");
  const feedback = lessonReducer(checking, {
    type: "SUBMIT_SUCCESS",
    currentExercise: first,
    response: {
      is_correct: correct,
      correct_display: "gato",
      feedback_message: "",
      hearts_remaining: 0,
      session_status: status,
    },
  });
  expect(feedback.phase).toBe("feedback");
  return lessonReducer(feedback, { type: "CONTINUE_NEXT" });
}

it("lets a learner earn hearts in practice starting from zero", () => {
  expect(submit(true, "in_progress")).toMatchObject({
    phase: "answering",
    queue: [second],
    completedUniqueIds: [1],
  });
  expect(submit(false, "in_progress")).toMatchObject({
    phase: "answering",
    queue: [second, first],
    completedUniqueIds: [],
  });
});
it("shows the failure modal after the server ends a standard lesson", () => {
  expect(submit(false, "failed")).toMatchObject({ phase: "out_of_hearts", hearts: 0 });
});

it("can retry completion after skipping the final speaking prompt", () => {
  const answering = {
    ...createInitialLessonState(false),
    phase: "answering" as const,
    queue: [{ ...first, exercise_type: "speaking" as const }],
    totalUnique: 2,
    completedUniqueIds: [2],
  };
  const skipped = lessonReducer(answering, { type: "SKIP_SPEAKING_SUCCESS", exerciseId: first.id });
  const completing = lessonReducer(skipped, { type: "COMPLETE_START" });
  const failed = lessonReducer(completing, { type: "COMPLETE_ERROR" });
  expect(failed).toMatchObject({ phase: "completion_error", queue: [], completedUniqueIds: [2] });
  expect(lessonReducer(failed, { type: "COMPLETE_START" }).phase).toBe("completing");
});

it("keeps the selected word and replay audio for a missed listening answer", () => {
  const exercise = ExerciseSchema.parse({
    id: 10,
    order_index: 1,
    exercise_type: "multiple_choice",
    prompt_instruction: "Which Spanish word did you hear?",
    prompt_text: "",
    prompt_audio_text: "piso",
    options: [
      { id: 11, order_index: 1, text: "peso" },
      { id: 12, order_index: 2, text: "piso" },
    ],
  });
  const checking = {
    ...createInitialLessonState(false),
    phase: "checking" as const,
    currentAnswer: { type: "multiple_choice" as const, option_id: 11 },
  };
  const feedback = lessonReducer(checking, {
    type: "SUBMIT_SUCCESS",
    currentExercise: exercise,
    response: {
      is_correct: false,
      correct_display: "piso",
      feedback_message: "",
      hearts_remaining: 4,
      session_status: "in_progress",
    },
  });
  expect(feedback.reviewLog).toEqual([
    { prompt: "", audioText: "piso", selectedWord: "peso", solution: "piso", correct: false },
  ]);
});

it("shows the saved result and title when recovering after the final answer", () => {
  const completion = {
    session_id: "0917c0c5-bd0a-4a12-bbeb-a315ebbfcd1d",
    xp_earned: 20,
    perfect_bonus: 5,
    total_xp: 360,
    weekly_xp: 165,
    daily_xp_earned: 65,
    daily_xp_goal: 50,
    daily_goal_met: true,
    accuracy_percent: 100,
    streak_incremented: true,
    new_streak: 6,
    hearts_restored: 0,
    hearts: 4,
    unlocked_lesson_id: 4,
    newly_unlocked_achievements: [],
  };
  const state = lessonReducer(createInitialLessonState(false), {
    type: "COMPLETE_SUCCESS",
    completion,
    lessonTitle: "Animals",
  });
  expect(state).toMatchObject({ phase: "finished", lessonTitle: "Animals", completion });
});

it("shows server expiry even while resuming a session", () => {
  const loading = lessonReducer(createInitialLessonState(true), {
    type: "INIT_START",
    timed: true,
  });
  const expired = lessonReducer(loading, { type: "EXPIRED" });
  expect(expired.timeExpired).toBe(true);
  expect(expired.secondsLeft).toBe(0);
  expect(expired.phase).not.toBe("loading");
});

it("shows mistake review intro once unseen exercises finish and tracks mistake IDs", () => {
  const afterWrong = submit(false, "in_progress");
  expect(afterWrong.mistakeExerciseIds).toEqual([1]);
  expect(afterWrong.phase).toBe("answering");

  const checkingSecond = lessonReducer(afterWrong, { type: "SUBMIT_START" });
  const feedbackSecond = lessonReducer(checkingSecond, {
    type: "SUBMIT_SUCCESS",
    currentExercise: second,
    response: {
      is_correct: true,
      correct_display: "perro",
      feedback_message: "Awesome!",
      hearts_remaining: 3,
      session_status: "in_progress",
    },
  });
  const intro = lessonReducer(feedbackSecond, { type: "CONTINUE_NEXT" });
  expect(intro.phase).toBe("review_intro");
  expect(intro.queue).toEqual([first]);

  const resumed = lessonReducer(intro, { type: "START_MISTAKE_REVIEW" });
  expect(resumed.phase).toBe("answering");
  expect(resumed.reviewIntroShown).toBe(true);
});

it("skips missed timer ticks and expires against the local deadline", () => {
  const initial = createInitialLessonState(true);
  const afterSleep = lessonReducer(initial, { type: "TICK_TIMER", seconds: 14 });
  expect(afterSleep.secondsLeft).toBe(14);
  expect(lessonReducer(afterSleep, { type: "TICK_TIMER", seconds: 15 }).secondsLeft).toBe(14);
  const expired = lessonReducer(afterSleep, { type: "TICK_TIMER", seconds: 0 });
  expect(expired.timeExpired).toBe(true);
});
