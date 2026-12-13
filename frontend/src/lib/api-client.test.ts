import { afterEach, expect, it, vi } from "vitest";
import { leaderboardApi } from "@/features/leaderboard/api";
import { lessonApi } from "@/features/lesson/api";
import { createInitialLessonState, lessonReducer } from "@/features/lesson/lessonReducer";
import { gamificationApi } from "@/features/gamification/api";
import { resolveApiBaseUrl } from "@/lib/api-client";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("does not send a JSON content type on bodyless GET requests", async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({}, { status: 503 }));
  vi.stubGlobal("fetch", fetchMock);

  await expect(leaderboardApi.getLeaderboard(25)).rejects.toMatchObject({ status: 503 });

  const options = fetchMock.mock.calls[0][1] as RequestInit;
  expect(options.method).toBe("GET");
  expect(new Headers(options.headers).has("Content-Type")).toBe(false);
});

it("carries a validated lesson from start through feedback to earned XP", async () => {
  const sessionId = "0da384e0-832a-44c5-b8e9-aadc779f2f50";
  const exercise = {
    id: 1,
    order_index: 1,
    exercise_type: "type_answer",
    prompt_instruction: "Translate",
    prompt_text: "cat",
    options: [],
  };
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        session_id: sessionId,
        lesson_id: 5,
        lesson_title: "Animals",
        is_practice_mode: false,
        hearts: 4,
        max_hearts: 5,
        exercises: [exercise],
      }),
    )
    .mockResolvedValueOnce(
      Response.json({
        is_correct: true,
        correct_display: "gato",
        feedback_message: "Correct!",
        hearts_remaining: 4,
        session_status: "in_progress",
      }),
    )
    .mockResolvedValueOnce(
      Response.json({
        session_id: sessionId,
        xp_earned: 20,
        perfect_bonus: 5,
        total_xp: 360,
        weekly_xp: 165,
        daily_xp_earned: 65,
        daily_xp_goal: 50,
        daily_goal_met: true,
        accuracy_percent: 100,
        streak_incremented: true,
        new_streak: 4,
        hearts_restored: 0,
        hearts: 4,
        unlocked_lesson_id: 6,
        newly_unlocked_achievements: [],
      }),
    );
  vi.stubGlobal("fetch", fetchMock);

  const started = await lessonApi.startLesson(5);
  let state = lessonReducer(createInitialLessonState(false), {
    type: "INIT_SUCCESS",
    payload: {
      sessionId: started.session_id,
      lessonTitle: started.lesson_title,
      queue: started.exercises,
      totalUnique: 1,
      completedUniqueIds: [],
      hearts: started.hearts,
    },
  });
  const answer = { type: "type_answer", text: "gato" } as const;
  state = lessonReducer(state, { type: "SET_ANSWER", answer });
  state = lessonReducer(state, { type: "SUBMIT_START" });
  const response = await lessonApi.submitAnswer(sessionId, exercise.id, answer, "answer-key");
  state = lessonReducer(state, {
    type: "SUBMIT_SUCCESS",
    response,
    currentExercise: started.exercises[0],
  });
  expect(state).toMatchObject({ phase: "feedback", hearts: 4, feedback: { is_correct: true } });
  state = lessonReducer(state, { type: "COMPLETE_START" });
  expect(state.phase).toBe("completing");

  const completion = await lessonApi.completeAttempt(sessionId);
  state = lessonReducer(state, { type: "COMPLETE_SUCCESS", completion });
  expect(state).toMatchObject({
    phase: "finished",
    completion: { xp_earned: 20, total_xp: 360, unlocked_lesson_id: 6 },
  });
  expect(fetchMock.mock.calls.map(([url]) => new URL(url).pathname)).toEqual([
    "/api/lessons/5/attempts",
    "/api/attempts/" + sessionId + "/answers",
    "/api/attempts/" + sessionId + "/complete",
  ]);
});

it("starts a lesson without learner credentials", async () => {
  const fetchMock = vi
    .fn()
    .mockImplementation(() =>
      Promise.resolve(
        Response.json({ error: { code: "LESSON_LOCKED", message: "Locked" } }, { status: 403 }),
      ),
    );
  vi.stubGlobal("fetch", fetchMock);
  await expect(lessonApi.startLesson(1)).rejects.toMatchObject({ code: "LESSON_LOCKED" });
  const options = fetchMock.mock.calls[0][1] as RequestInit;
  expect(new Headers(options.headers).has("Authorization")).toBe(false);
  expect(options.credentials).toBe("omit");
});

it("rejects invalid path, query and body inputs before sending", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  for (const request of [
    () => lessonApi.startLesson(0),
    () => lessonApi.resumeAttempt("../other"),
    () => leaderboardApi.getLeaderboard(101),
    () => gamificationApi.updateSettings({ timezone: "" }),
  ]) {
    await expect(request()).rejects.toMatchObject({
      kind: "contract",
      code: "INVALID_REQUEST_INPUT",
    });
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

it("preserves domain errors for locked lessons", async () => {
  const error = { code: "LESSON_LOCKED", message: "Finish the previous lesson." };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error }, { status: 403 })));
  await expect(lessonApi.startLesson(5)).rejects.toMatchObject({
    ...error,
    kind: "http",
    status: 403,
  });
});

it("distinguishes network, JSON and response contract failures", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Offline"))
      .mockResolvedValueOnce(new Response("bad"))
      .mockResolvedValueOnce(Response.json({ hearts: 5 })),
  );
  await expect(gamificationApi.getMe()).rejects.toMatchObject({ kind: "network", status: null });
  await expect(gamificationApi.getMe()).rejects.toMatchObject({
    kind: "contract",
    code: "INVALID_JSON_RESPONSE",
  });
  await expect(gamificationApi.getMe()).rejects.toMatchObject({
    kind: "contract",
    code: "INVALID_RESPONSE_CONTRACT",
  });
});

it("uses a localhost default in development and requires a secure explicit production URL", () => {
  expect(resolveApiBaseUrl(undefined, "development")).toBe("http://127.0.0.1:8000");
  expect(() => resolveApiBaseUrl(undefined, "production")).toThrow(
    expect.objectContaining({ code: "API_BASE_URL_REQUIRED" }),
  );
  expect(() => resolveApiBaseUrl("http://127.0.0.1:8000", "production")).toThrow(
    expect.objectContaining({ code: "INVALID_API_BASE_URL" }),
  );
  expect(resolveApiBaseUrl("https://api.example.test/", "production")).toBe(
    "https://api.example.test",
  );
});
