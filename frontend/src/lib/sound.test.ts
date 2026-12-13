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
    expect.objectContaining({ lang: "es-MX", voice, rate: 1 }),
  );
  expect(speak).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({ lang: "es-MX", voice, rate: 0.65 }),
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

it("resumes paused speech and ignores errors from a replaced utterance", () => {
  const speak = vi.fn<(utterance: SpeechSynthesisUtterance) => void>();
  const resume = vi.fn();
  const onUnavailable = vi.fn();
  vi.stubGlobal("window", {
    speechSynthesis: { cancel: vi.fn(), speak, resume, paused: true, getVoices: () => [] },
  });
  vi.stubGlobal("SpeechSynthesisUtterance", class {});

  speakSpanish("Hola", true, false, onUnavailable);
  speakSpanish("Gracias", true, false, onUnavailable);
  expect(resume).toHaveBeenCalledTimes(2);

  const [first, second] = speak.mock.calls.map(([utterance]) => utterance);
  const error = { error: "synthesis-failed" } as SpeechSynthesisErrorEvent;
  first.onerror?.(error);
  expect(onUnavailable).not.toHaveBeenCalled();
  second.onerror?.(error);
  expect(onUnavailable).toHaveBeenCalledOnce();
});
