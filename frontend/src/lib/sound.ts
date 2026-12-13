"use client";

let audioCtx: AudioContext | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.09,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  amp.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
  amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + startOffset + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playTilePop(enabled = true) {
  if (!enabled) return;
  playTone(540, 0, 0.06, "triangle", 0.06);
}

export function playCorrectChime(enabled = true) {
  if (!enabled) return;
  playTone(587.33, 0, 0.11, "triangle", 0.1);
  playTone(880, 0.09, 0.22, "triangle", 0.11);
}

export function playWrongTone(enabled = true) {
  if (!enabled) return;
  playTone(230, 0, 0.14, "sawtooth", 0.06);
  playTone(175, 0.12, 0.22, "sawtooth", 0.06);
}

export function playCelebrationFanfare(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0, 0.12, "triangle", 0.1);
  playTone(659.25, 0.11, 0.12, "triangle", 0.1);
  playTone(783.99, 0.22, 0.14, "triangle", 0.1);
  playTone(1046.5, 0.34, 0.35, "triangle", 0.12);
}

export function speakSpanish(
  text: string | null | undefined,
  enabled = true,
  slow = false,
  onUnavailable?: () => void,
) {
  if (!enabled || !text) return;
  const synthesis = typeof window === "undefined" ? undefined : window.speechSynthesis;
  if (!synthesis) {
    onUnavailable?.();
    return;
  }
  try {
    const utter = new SpeechSynthesisUtterance(text);
    const voices = synthesis.getVoices();
    const voice =
      voices.find((voice) => voice.lang.toLowerCase() === "es-es") ??
      voices.find((voice) => /^es(?:[-_]|$)/i.test(voice.lang));
    utter.lang = voice?.lang ?? "es-ES";
    if (voice) utter.voice = voice;
    utter.rate = slow ? 0.65 : 1;
    const release = () => {
      if (activeUtterance !== utter) return false;
      activeUtterance = null;
      return true;
    };
    utter.onend = release;
    utter.onerror = ({ error }) => {
      if (release() && error !== "canceled" && error !== "interrupted") onUnavailable?.();
    };
    // Keep a reference until playback ends and ignore callbacks from replaced audio.
    activeUtterance = utter;
    synthesis.cancel();
    if (synthesis.paused) synthesis.resume();
    synthesis.speak(utter);
  } catch {
    activeUtterance = null;
    onUnavailable?.();
  }
}
