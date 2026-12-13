import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("canvas-confetti", () => ({
  default: vi.fn(),
}));

import confetti from "canvas-confetti";
import { resetCelebrationCache, triggerCelebration } from "./confetti";

describe("triggerCelebration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetCelebrationCache();

    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      innerWidth: 1280,
      matchMedia: vi.fn().mockImplementation(() => ({
        matches: false,
        media: "(prefers-reduced-motion: reduce)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        clear: () => store.clear(),
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("fires confetti and blocks duplicate runs with the same dedupeKey", async () => {
    expect(await triggerCelebration("lessonComplete", "session-1")).toBe(true);
    expect(confetti).toHaveBeenCalledTimes(1);

    // Duplicate re-render or refresh with same session key must not fire again
    expect(await triggerCelebration("lessonComplete", "session-1")).toBe(false);
    expect(confetti).toHaveBeenCalledTimes(1);
  });

  it("respects prefers-reduced-motion preferences", async () => {
    vi.stubGlobal("window", {
      ...window,
      matchMedia: vi.fn().mockImplementation(() => ({
        matches: true,
        media: "(prefers-reduced-motion: reduce)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });

    expect(await triggerCelebration("perfectScore", "session-2")).toBe(false);
    expect(confetti).not.toHaveBeenCalled();
  });

  it("scales down particles on narrow mobile viewports", async () => {
    vi.stubGlobal("window", {
      ...window,
      innerWidth: 375,
    });

    expect(await triggerCelebration("dailyGoalComplete", "daily-1")).toBe(true);
    expect(confetti).toHaveBeenCalledWith(
      expect.objectContaining({
        particleCount: 27,
        disableForReducedMotion: true,
      }),
    );
  });
});
