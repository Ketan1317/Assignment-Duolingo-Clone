"use client";

import { PronunciationButtons } from "@/components/lesson/PronunciationButtons";

import { AlertCircle, Mic, RotateCcw, Square } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";

import { CompanionCharacter } from "@/components/icons/DuoIcons";
import { lessonApi } from "@/features/lesson/api";
import type { AnswerPayload, Exercise } from "@/features/lesson/types";
import { ApiError } from "@/lib/api-error";
import { playTilePop } from "@/lib/sound";

const MAX_RECORDING_SECONDS = 10;
const MIN_AUDIO_BLOB_BYTES = 256;
const MIN_AUDIO_PEAK_RMS = 0.004;

type MicStatus = "ready" | "requesting" | "recording" | "transcribing" | "transcribed" | "error";

interface SpeakingExerciseProps {
  exercise: Exercise;
  sessionId: string | null;
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  onSkipSpeaking?: () => void;
  disabled: boolean;
  soundEnabled: boolean;
  feedbackStatus?: "correct" | "incorrect" | null;
}

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

export function SpeakingExercise({
  exercise,
  sessionId,
  value,
  onChange,
  onSkipSpeaking,
  disabled,
  soundEnabled,
  feedbackStatus = null,
}: SpeakingExerciseProps) {
  const [status, setStatus] = useState<MicStatus>("ready");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const peakRmsRef = useRef<number>(0);
  const captureGeneration = useRef(0);

  const transcript = value && value.type === "speaking" ? value.transcript : null;

  const stopResources = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // Already stopped
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      captureGeneration.current += 1;
      stopResources();
    };
  }, [stopResources]);

  const handleStopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    }
  }, []);

  const handleStartRecording = async () => {
    if (disabled || status === "requesting" || status === "transcribing") return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setStatus("error");
      setErrorMsg(
        "Microphone recording is unavailable in this browser. You can skip speaking below.",
      );
      return;
    }

    setErrorMsg(null);
    setStatus("requesting");
    const generation = ++captureGeneration.current;
    onChange(null);
    setConfidence(null);
    chunksRef.current = [];
    peakRmsRef.current = 0;

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      if (generation !== captureGeneration.current) return;
      const domName = err instanceof DOMException ? err.name : "";
      setStatus("error");
      setErrorMsg(
        domName === "NotAllowedError" || domName === "PermissionDeniedError"
          ? "Microphone permission was denied. Allow mic access or click Can't speak now."
          : "No working microphone was detected. Connect a mic to retry or skip speaking.",
      );
      return;
    }

    if (generation !== captureGeneration.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    const microphone = stream.getAudioTracks()[0];
    const microphoneUnavailable = () =>
      !microphone || !microphone.enabled || microphone.muted || microphone.readyState === "ended";
    const mutedMessage = "Your microphone is muted or disconnected. Turn it on and try again.";
    if (microphoneUnavailable()) {
      stream.getTracks().forEach((track) => track.stop());
      setErrorMsg(mutedMessage);
      setStatus("error");
      return;
    }
    streamRef.current = stream;
    let sampledAudio = false;

    // Optional lightweight RMS monitor to catch pure silence before spending API quota
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const buf = new Float32Array(analyser.fftSize);
        const sampleRms = () => {
          if (
            generation !== captureGeneration.current ||
            !recorderRef.current ||
            recorderRef.current.state !== "recording"
          )
            return;
          if (ctx.state === "running") {
            sampledAudio = true;
            analyser.getFloatTimeDomainData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i += 1) sum += buf[i] * buf[i];
            const rms = Math.sqrt(sum / buf.length);
            if (rms > peakRmsRef.current) peakRmsRef.current = rms;
          }
          requestAnimationFrame(sampleRms);
        };
        requestAnimationFrame(sampleRms);
      }
    } catch {
      // Server validation still runs if this browser cannot measure input levels.
    }

    const mimeType = pickSupportedMimeType();
    let recorder: MediaRecorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      stopResources();
      setErrorMsg("Could not start recording. Check your microphone and retry.");
      setStatus("error");
      return;
    }
    recorderRef.current = recorder;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunksRef.current.push(ev.data);
      }
    };

    recorder.onstop = async () => {
      if (generation !== captureGeneration.current) return;
      const micUnavailable = microphoneUnavailable();
      const capturedMime = recorder.mimeType || mimeType || "audio/webm";
      const blob = new Blob(chunksRef.current, { type: capturedMime });
      stopResources();

      if (
        micUnavailable ||
        blob.size < MIN_AUDIO_BLOB_BYTES ||
        (sampledAudio && peakRmsRef.current < MIN_AUDIO_PEAK_RMS)
      ) {
        setStatus("error");
        setErrorMsg(
          micUnavailable
            ? mutedMessage
            : "No voice detected. Check that your microphone is on, then speak and try again.",
        );
        return;
      }

      if (!sessionId) {
        setStatus("error");
        setErrorMsg("Lesson session unavailable. Please retry.");
        return;
      }

      setStatus("transcribing");
      try {
        const result = await lessonApi.transcribeSpeech(sessionId, exercise.id, blob);
        if (generation !== captureGeneration.current) return;
        setConfidence(result.confidence);
        setStatus("transcribed");
        onChange({ type: "speaking", transcript: result.transcript });
      } catch (err) {
        if (generation !== captureGeneration.current) return;
        setStatus("error");
        if (err instanceof ApiError) {
          setErrorMsg(err.message);
        } else {
          setErrorMsg("Could not process your recording. Check your connection and retry.");
        }
      }
    };

    playTilePop(soundEnabled);
    try {
      recorder.start(250);
    } catch {
      stopResources();
      setErrorMsg("Could not start recording. Check your microphone and retry.");
      setStatus("error");
      return;
    }
    setElapsedSec(0);
    setStatus("recording");

    const startedAt = Date.now();
    timerRef.current = setInterval(() => {
      const sec = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(sec);
      if (sec >= MAX_RECORDING_SECONDS) {
        handleStopRecording();
      }
    }, 250);
  };

  const transcriptBoxClass =
    feedbackStatus === "correct"
      ? "border-[rgb(var(--color-owl))] bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]"
      : feedbackStatus === "incorrect"
        ? "border-[rgb(var(--color-cardinal))] bg-[rgb(var(--color-walking-fish))] text-[rgb(var(--color-fire-ant))]"
        : "border-[rgb(var(--color-sky-border))] bg-[rgb(var(--color-iguana))] text-[rgb(var(--color-whale))]";

  return (
    <div className="space-y-6">
      <h1 className="text-[24px] sm:text-[26px] font-black text-[rgb(var(--color-black-text))] leading-tight">
        {exercise.prompt_instruction}
      </h1>

      {/* Companion character + spoken target prompt bubble */}
      <div className="flex items-start gap-3.5">
        <CompanionCharacter variant="lily" size={68} className="shrink-0 mt-1" />
        <div className="flex-1 rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 sm:p-5 space-y-1.5">
          <div className="flex items-center gap-3 flex-wrap">
            {exercise.prompt_audio_text && (
              <PronunciationButtons text={exercise.prompt_audio_text} />
            )}
            <span className="text-xl font-extrabold text-[rgb(var(--color-black-text))]">
              {exercise.prompt_text}
            </span>
          </div>
          {exercise.hint_text && (
            <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] pl-12">
              {exercise.hint_text}
            </p>
          )}
        </div>
      </div>

      {/* Microphone capture stage */}
      <div className="flex flex-col items-center gap-4 pt-2">
        {status === "recording" ? (
          <button
            type="button"
            disabled={disabled}
            onClick={handleStopRecording}
            aria-label="Stop recording"
            className="duo-btn-3d w-full max-w-[340px] h-14 bg-[rgb(var(--color-cardinal))] text-white border-b-4 border-[#B91C1C] gap-3 text-sm"
          >
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
            </span>
            <Square className="w-4 h-4 fill-current" />
            <span>
              Tap to Stop ({elapsedSec}s / {MAX_RECORDING_SECONDS}s)
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={disabled || status === "requesting" || status === "transcribing"}
            onClick={() => void handleStartRecording()}
            aria-label={transcript ? "Record again" : "Tap to speak"}
            className={`duo-btn-3d w-full max-w-[340px] h-14 gap-3 text-sm ${
              status === "transcribing"
                ? "bg-[rgb(var(--color-swan))] text-[rgb(var(--color-wolf))] border-b-4 border-[rgb(var(--color-locked-lip))]"
                : "bg-[rgb(var(--color-snow))] text-[rgb(var(--color-macaw))] border-2 border-[rgb(var(--color-swan))] border-b-4 border-b-[rgb(var(--color-locked-lip))] hover:bg-[rgb(var(--color-polar))]"
            }`}
          >
            {status === "requesting" ? (
              <span>Opening microphone...</span>
            ) : status === "transcribing" ? (
              <span>Listening &amp; Checking...</span>
            ) : transcript ? (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>Re-record Answer</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>Tap to Speak</span>
              </>
            )}
          </button>
        )}

        {transcript && (
          <div
            className={`w-full max-w-[440px] rounded-2xl border-2 px-4 py-3 text-center ${transcriptBoxClass}`}
          >
            <p className="text-xs font-black uppercase tracking-wider opacity-80 mb-0.5">
              Transcribed Speech{" "}
              {confidence !== null
                ? `• ${Math.round(confidence * 100)}% recognition confidence`
                : ""}
            </p>
            <p className="text-base font-extrabold">&ldquo;{transcript}&rdquo;</p>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="w-full max-w-[460px] rounded-2xl border-2 border-[rgb(var(--color-cardinal))] bg-[rgb(var(--color-walking-fish))] px-4 py-3 text-center space-y-2"
          >
            <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[rgb(var(--color-fire-ant))]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <div>
              <button
                type="button"
                disabled={disabled}
                onClick={() => void handleStartRecording()}
                className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-macaw))] hover:underline cursor-pointer"
              >
                Retry Microphone
              </button>
            </div>
          </div>
        )}

        {onSkipSpeaking && !disabled && !transcript && (
          <button
            type="button"
            onClick={onSkipSpeaking}
            className="text-xs font-black uppercase tracking-wider text-[rgb(var(--color-hare))] hover:text-[rgb(var(--color-wolf))] py-1 cursor-pointer"
          >
            Can&apos;t speak now
          </button>
        )}
      </div>
    </div>
  );
}
