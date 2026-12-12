import { afterEach, expect, it, vi } from "vitest";
import { leaderboardApi } from "@/features/leaderboard/api";
import { lessonApi } from "@/features/lesson/api";
import { gamificationApi } from "@/features/gamification/api";
import { resolveApiBaseUrl } from "@/lib/api-client";

afterEach(() => {
  vi.unstubAllGlobals();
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
