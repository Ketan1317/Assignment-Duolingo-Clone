"use client";

import type { Options, Shape } from "canvas-confetti";

export type CelebrationPreset =
  | "lessonComplete"
  | "perfectScore"
  | "achievementUnlock"
  | "streakMilestone"
  | "dailyGoalComplete"
  | "legendaryComplete";

const DUOLINGO_PALETTE = ["#58CC02", "#1CB0F6", "#FFC700", "#FF9600", "#CE82FF", "#FF4B4B"];
const STREAK_PALETTE = ["#FF9600", "#FFC700", "#FF4B4B"];
const STAR_PALETTE = ["#FFC700", "#CE82FF", "#FFFFFF", "#1CB0F6"];
const LEGENDARY_PALETTE = ["#CE82FF", "#FFC700", "#58CC02", "#1CB0F6"];

const celebratedKeys = new Set<string>();
const STORAGE_PREFIX = "duo_celebrated_";

function isReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    (typeof document !== "undefined" &&
      document.documentElement.classList.contains("animations-disabled"))
  );
}

export function hasCelebrated(dedupeKey: string): boolean {
  if (celebratedKeys.has(dedupeKey)) return true;
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(`${STORAGE_PREFIX}${dedupeKey}`) === "1";
  } catch {
    return false;
  }
}

function markCelebrated(dedupeKey: string): void {
  celebratedKeys.add(dedupeKey);
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${dedupeKey}`, "1");
  } catch {
    // Ignore storage quota / private-browsing errors cleanly.
  }
}

export function resetCelebrationCache(): void {
  celebratedKeys.clear();
}

function particleScale(): number {
  if (typeof window === "undefined") return 1;
  return window.innerWidth < 640 ? 0.6 : 1;
}

function fireSideCannons(
  confetti: (options: Options) => unknown,
  colors: string[],
  scale: number,
  withStars = false,
): void {
  const shapes: Shape[] = withStars ? ["star", "circle", "square"] : ["circle", "square"];
  const count = Math.max(18, Math.round(36 * scale));

  void confetti({
    particleCount: count,
    angle: 60,
    spread: 56,
    origin: { x: 0.04, y: 0.72 },
    colors,
    shapes,
    zIndex: 60,
    disableForReducedMotion: true,
  });

  void confetti({
    particleCount: count,
    angle: 120,
    spread: 56,
    origin: { x: 0.96, y: 0.72 },
    colors,
    shapes,
    zIndex: 60,
    disableForReducedMotion: true,
  });
}

/**
 * Trigger a Duolingo-style `canvas-confetti` celebration preset.
 * Respects `prefers-reduced-motion`, adapts particle volume for mobile,
 * and deduplicates repeated calls across renders/refreshes when `dedupeKey` is provided.
 */
export async function triggerCelebration(
  preset: CelebrationPreset,
  dedupeKey?: string,
): Promise<boolean> {
  if (typeof window === "undefined" || isReducedMotion()) return false;
  if (dedupeKey && hasCelebrated(dedupeKey)) return false;
  const confetti = await import("canvas-confetti").then(
    (module) => module.default,
    () => null,
  );
  if (!confetti || isReducedMotion() || (dedupeKey && hasCelebrated(dedupeKey))) return false;
  if (dedupeKey) markCelebrated(dedupeKey);

  const scale = particleScale();

  switch (preset) {
    case "lessonComplete": {
      void confetti({
        particleCount: Math.max(24, Math.round(55 * scale)),
        spread: 72,
        origin: { y: 0.66 },
        colors: DUOLINGO_PALETTE,
        zIndex: 60,
        disableForReducedMotion: true,
      });
      return true;
    }

    case "perfectScore": {
      fireSideCannons(confetti, DUOLINGO_PALETTE, scale);
      setTimeout(() => {
        if (!isReducedMotion()) fireSideCannons(confetti, DUOLINGO_PALETTE, scale * 0.85, true);
      }, 240);
      return true;
    }

    case "achievementUnlock": {
      void confetti({
        particleCount: Math.max(16, Math.round(32 * scale)),
        spread: 85,
        startVelocity: 32,
        scalar: 1.25,
        shapes: ["star"],
        colors: STAR_PALETTE,
        origin: { y: 0.42 },
        zIndex: 60,
        disableForReducedMotion: true,
      });
      return true;
    }

    case "streakMilestone": {
      void confetti({
        particleCount: Math.max(20, Math.round(44 * scale)),
        spread: 64,
        startVelocity: 38,
        colors: STREAK_PALETTE,
        origin: { y: 0.62 },
        zIndex: 60,
        disableForReducedMotion: true,
      });
      return true;
    }

    case "dailyGoalComplete": {
      void confetti({
        particleCount: Math.max(20, Math.round(45 * scale)),
        spread: 68,
        colors: ["#FFC700", "#58CC02", "#1CB0F6"],
        origin: { x: 0.5, y: 0.58 },
        zIndex: 60,
        disableForReducedMotion: true,
      });
      return true;
    }

    case "legendaryComplete": {
      fireSideCannons(confetti, LEGENDARY_PALETTE, scale, true);
      setTimeout(() => {
        if (!isReducedMotion()) {
          void confetti({
            particleCount: Math.max(20, Math.round(40 * scale)),
            spread: 95,
            scalar: 1.3,
            shapes: ["star"],
            colors: ["#FFC700", "#CE82FF", "#FFFFFF"],
            origin: { y: 0.46 },
            zIndex: 60,
            disableForReducedMotion: true,
          });
        }
      }, 260);
      return true;
    }
  }
}
