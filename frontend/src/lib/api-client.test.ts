import { afterEach, expect, it, vi } from "vitest";
import { leaderboardApi } from "@/features/leaderboard/api";
import { lessonApi } from "@/features/lesson/api";
import { gamificationApi } from "@/features/gamification/api";

afterEach(() => {
  vi.unstubAllGlobals();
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
