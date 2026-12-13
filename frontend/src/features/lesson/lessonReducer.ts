import type {
  AnswerPayload,
  AnswerResponse,
  CompleteLessonResponse,
  Exercise,
  LessonType,
} from "./types";

export type LessonPhase =
  | "idle"
  | "loading"
  | "answering"
  | "checking"
  | "feedback"
  | "review_intro"
  | "out_of_hearts"
  | "legendary_failed"
  | "completing"
  | "completion_error"
  | "finished";

export interface ReviewItem {
  prompt: string;
  solution: string;
  correct: boolean;
  selectedWord?: string;
  audioText?: string;
}

export interface LessonState {
  phase: LessonPhase;
  sessionId: string | null;
  lessonTitle: string;
  lessonType: LessonType;
  exerciseStep: number;
  queue: Exercise[];
  totalUnique: number;
  completedUniqueIds: number[];
  hearts: number;
  comboCount: number;
  secondsLeft: number | null;
  initError: string | null;
  currentAnswer: AnswerPayload | null;
  feedback: AnswerResponse | null;
  completion: CompleteLessonResponse | null;
  quitConfirmOpen: boolean;
  reviewOpen: boolean;
  reviewLog: ReviewItem[];
  mistakeExerciseIds: number[];
  reviewIntroShown: boolean;
  timeExpired: boolean;
}

export type LessonAction =
  | { type: "INIT_START"; timed: boolean }
  | {
      type: "INIT_SUCCESS";
      payload: {
        sessionId: string;
        lessonTitle: string;
        lessonType?: LessonType;
        queue: Exercise[];
        totalUnique: number;
        completedUniqueIds: number[];
        hearts: number;
        timeLimitSeconds?: number | null;
      };
    }
  | { type: "INIT_OUT_OF_HEARTS" }
  | { type: "INIT_ERROR"; message: string }
  | { type: "SET_ANSWER"; answer: AnswerPayload | null }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_SUCCESS"; response: AnswerResponse; currentExercise: Exercise }
  | { type: "SUBMIT_ERROR" }
  | { type: "CONTINUE_NEXT" }
  | { type: "START_MISTAKE_REVIEW" }
  | { type: "SKIP_EXERCISE" }
  | { type: "SKIP_SPEAKING_SUCCESS"; exerciseId: number }
  | { type: "COMPLETE_START" }
  | { type: "COMPLETE_SUCCESS"; completion: CompleteLessonResponse; lessonTitle?: string }
  | { type: "COMPLETE_ERROR"; isOutOfHearts?: boolean }
  | { type: "EXPIRED" }
  | { type: "TICK_TIMER"; seconds: number }
  | { type: "SET_QUIT_CONFIRM"; open: boolean }
  | { type: "SET_REVIEW_OPEN"; open: boolean }
  | { type: "CLOSE_OUT_OF_HEARTS_MODAL" };

export function createInitialLessonState(timed: boolean): LessonState {
  return {
    phase: "loading",
    sessionId: null,
    lessonTitle: "Lesson",
    lessonType: "standard",
    exerciseStep: 0,
    queue: [],
    totalUnique: 5,
    completedUniqueIds: [],
    hearts: 5,
    comboCount: 0,
    secondsLeft: timed ? 60 : null,
    initError: null,
    currentAnswer: null,
    feedback: null,
    completion: null,
    quitConfirmOpen: false,
    reviewOpen: false,
    reviewLog: [],
    mistakeExerciseIds: [],
    reviewIntroShown: false,
    timeExpired: false,
  };
}

export function lessonReducer(state: LessonState, action: LessonAction): LessonState {
  switch (action.type) {
    case "INIT_START":
      return createInitialLessonState(action.timed);

    case "INIT_SUCCESS":
      return {
        ...state,
        phase: "answering",
        sessionId: action.payload.sessionId,
        lessonTitle: action.payload.lessonTitle,
        lessonType: action.payload.lessonType ?? "standard",
        exerciseStep: 0,
        queue: action.payload.queue,
        totalUnique: action.payload.totalUnique,
        completedUniqueIds: action.payload.completedUniqueIds,
        hearts: action.payload.hearts,
        secondsLeft:
          action.payload.timeLimitSeconds !== undefined
            ? action.payload.timeLimitSeconds
            : state.secondsLeft,
        initError: null,
        currentAnswer: null,
        feedback: null,
        timeExpired: false,
      };

    case "INIT_OUT_OF_HEARTS":
      return {
        ...state,
        phase: "out_of_hearts",
        initError: null,
      };

    case "INIT_ERROR":
      return {
        ...state,
        phase: "idle",
        initError: action.message,
      };

    case "SET_ANSWER":
      return {
        ...state,
        currentAnswer: action.answer,
      };

    case "SUBMIT_START":
      if (state.phase !== "answering") return state;
      return {
        ...state,
        phase: "checking",
      };

    case "SUBMIT_SUCCESS": {
      const { response, currentExercise } = action;
      const nextCompleted = response.is_correct
        ? Array.from(new Set([...state.completedUniqueIds, currentExercise.id]))
        : state.completedUniqueIds;

      const nextMistakes = response.is_correct
        ? state.mistakeExerciseIds
        : Array.from(new Set([...state.mistakeExerciseIds, currentExercise.id]));

      const nextReview: ReviewItem = {
        prompt: currentExercise.prompt_text,
        solution: response.correct_display || response.feedback_message,
        correct: response.is_correct,
      };
      if (!currentExercise.prompt_text && currentExercise.prompt_audio_text) {
        nextReview.audioText = currentExercise.prompt_audio_text;
        const answer = state.currentAnswer;
        if (answer?.type === "multiple_choice") {
          nextReview.selectedWord = currentExercise.options.find(
            (option) => option.id === answer.option_id,
          )?.text;
        }
      }

      return {
        ...state,
        phase: "feedback",
        hearts: response.hearts_remaining,
        feedback: response,
        comboCount: response.is_correct ? state.comboCount + 1 : 0,
        completedUniqueIds: nextCompleted,
        mistakeExerciseIds: nextMistakes,
        reviewLog: [...state.reviewLog, nextReview],
      };
    }

    case "SUBMIT_ERROR":
      return {
        ...state,
        phase: "answering",
      };

    case "CONTINUE_NEXT": {
      if (state.phase !== "feedback" || !state.feedback) return state;
      if (state.feedback.session_status === "failed") {
        return {
          ...state,
          phase:
            state.lessonType === "legendary" && state.hearts > 0
              ? "legendary_failed"
              : "out_of_hearts",
          feedback: null,
          currentAnswer: null,
        };
      }
      const [head, ...rest] = state.queue;
      if (!head) return state;
      const nextQueue = state.feedback?.is_correct ? rest : [...rest, head];
      const enteringReviewIntro =
        nextQueue.length > 0 &&
        !state.reviewIntroShown &&
        nextQueue.every((ex) => state.mistakeExerciseIds.includes(ex.id));

      return {
        ...state,
        phase: enteringReviewIntro ? "review_intro" : "answering",
        exerciseStep: state.exerciseStep + 1,
        queue: nextQueue,
        currentAnswer: null,
        feedback: null,
      };
    }

    case "START_MISTAKE_REVIEW": {
      if (state.phase !== "review_intro") return state;
      return {
        ...state,
        phase: "answering",
        reviewIntroShown: true,
      };
    }

    case "SKIP_EXERCISE": {
      if (state.phase !== "answering") return state;
      const [head, ...rest] = state.queue;
      if (!head) return state;
      const nextQueue = [...rest, head];
      const nextMistakes = Array.from(new Set([...state.mistakeExerciseIds, head.id]));
      const enteringReviewIntro =
        nextQueue.length > 0 &&
        !state.reviewIntroShown &&
        nextQueue.every((ex) => nextMistakes.includes(ex.id));
      return {
        ...state,
        phase: enteringReviewIntro ? "review_intro" : "answering",
        exerciseStep: state.exerciseStep + 1,
        queue: nextQueue,
        mistakeExerciseIds: nextMistakes,
        currentAnswer: null,
      };
    }

    case "SKIP_SPEAKING_SUCCESS": {
      const nextQueue = state.queue.filter((ex) => ex.id !== action.exerciseId);
      const nextMistakes = state.mistakeExerciseIds.filter((id) => id !== action.exerciseId);
      const enteringReviewIntro =
        nextQueue.length > 0 &&
        !state.reviewIntroShown &&
        nextQueue.every((ex) => nextMistakes.includes(ex.id));

      return {
        ...state,
        phase: enteringReviewIntro ? "review_intro" : "answering",
        exerciseStep: state.exerciseStep + 1,
        queue: nextQueue,
        totalUnique: Math.max(1, state.totalUnique - 1),
        mistakeExerciseIds: nextMistakes,
        currentAnswer: null,
        feedback: null,
      };
    }

    case "COMPLETE_START":
      return {
        ...state,
        phase: "completing",
      };

    case "COMPLETE_SUCCESS":
      return {
        ...state,
        phase: "finished",
        completion: action.completion,
        lessonTitle: action.lessonTitle ?? state.lessonTitle,
        feedback: null,
      };

    case "COMPLETE_ERROR":
      return {
        ...state,
        phase: action.isOutOfHearts
          ? "out_of_hearts"
          : state.feedback
            ? "feedback"
            : "completion_error",
      };

    case "EXPIRED":
      return { ...state, phase: "answering", secondsLeft: 0, timeExpired: true };

    case "TICK_TIMER": {
      if (state.secondsLeft === null || state.secondsLeft <= 0) return state;
      const nextSec = Math.min(state.secondsLeft, action.seconds);
      if (nextSec === state.secondsLeft) return state;
      return {
        ...state,
        secondsLeft: nextSec,
        timeExpired: nextSec === 0,
      };
    }

    case "SET_QUIT_CONFIRM":
      return {
        ...state,
        quitConfirmOpen: action.open,
      };

    case "SET_REVIEW_OPEN":
      return {
        ...state,
        reviewOpen: action.open,
      };

    case "CLOSE_OUT_OF_HEARTS_MODAL":
      return {
        ...state,
        phase: "idle",
      };

    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
}
