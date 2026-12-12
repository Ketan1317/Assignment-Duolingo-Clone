import { afterEach, expect, it, vi } from "vitest";

import { speakSpanish } from "./sound";

afterEach(() => vi.unstubAllGlobals());

it("prefers a Spanish voice and supports normal and slow playback", () => {
  const voice = { lang: "es-MX" };
  const speak = vi.fn();
  vi.stubGlobal("window", {
    speechSynthesis: { cancel: vi.fn(), speak, getVoices: () => [{ lang: "en-US" }, voice] },
  });
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      constructor(readonly text: string) {}
    },
  );

  speakSpanish("Hola");
  speakSpanish("Hola", true, true);

  expect(speak).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({ lang: "es-ES", voice, rate: 1 }),
  );
  expect(speak).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ lang: "es-ES", voice, rate: 0.65 }),
  );
});

it("reports missing speech support without reporting intentionally muted playback", () => {
  const onUnavailable = vi.fn();
  vi.stubGlobal("window", {});

  speakSpanish("Hola", false, false, onUnavailable);
  expect(onUnavailable).not.toHaveBeenCalled();

  speakSpanish("Hola", true, false, onUnavailable);
  expect(onUnavailable).toHaveBeenCalledOnce();
});
