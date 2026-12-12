import type {
  AnswerPayload,
  AnswerResponse,
  CompleteLessonResponse,
  LeaderboardResponse,
  LearningPathResponse,
  LessonStartResponse,
  ProfileResponse,
  SessionResumeResponse,
  UserSummary,
} from "@/types/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") detail = body.detail;
    } catch {
      // keep default message
    }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getMe: () => request<UserSummary>("/api/me"),
  updateSettings: (payload: { daily_xp_goal?: 10 | 20 | 30 | 50; sound_enabled?: boolean; timezone?: string }) =>
    request<UserSummary>("/api/me/settings", { method: "PATCH", body: JSON.stringify(payload) }),
  getPath: () => request<LearningPathResponse>("/api/course/path"),
  startLesson: (lessonId: number) =>
    request<LessonStartResponse>(`/api/lessons/${lessonId}/start`, { method: "POST", body: "{}" }),
  startPractice: (timed = false) =>
    request<LessonStartResponse>(`/api/practice/start?timed=${timed}`, { method: "POST", body: "{}" }),
  resumeSession: (sessionId: string) => request<SessionResumeResponse>(`/api/sessions/${sessionId}`),
  submitAnswer: (sessionId: string, exerciseId: number, answer: AnswerPayload, idempotencyKey: string) =>
    request<AnswerResponse>(`/api/sessions/${sessionId}/answer`, {
      method: "POST",
      body: JSON.stringify({ exercise_id: exerciseId, answer, idempotency_key: idempotencyKey }),
    }),
  completeSession: (sessionId: string, timed = false) =>
    request<CompleteLessonResponse>(`/api/sessions/${sessionId}/complete?timed=${timed}`, {
      method: "POST",
      body: "{}",
    }),
  refillHearts: (method: "gems" | "practice") =>
    request<{ hearts: number; max_hearts: number; gems: number; next_heart_at: string | null }>("/api/hearts/refill", {
      method: "POST",
      body: JSON.stringify({ method }),
    }),
  getLeaderboard: () => request<LeaderboardResponse>("/api/leaderboard"),
  getProfile: () => request<ProfileResponse>("/api/profile"),
  simulateDay: (offsetDays = 1) =>
    request<UserSummary>("/api/dev/simulate-day", {
      method: "POST",
      body: JSON.stringify({ offset_days: offsetDays }),
    }),
};
