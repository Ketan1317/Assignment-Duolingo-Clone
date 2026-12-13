"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import React, { useEffect, useState } from "react";

import { ToastStack } from "@/components/ui/Toast";
import { useMeQuery } from "@/features/gamification/hooks";
import {
  PRONUNCIATION_STORAGE_KEY,
  readPronunciationAudio,
  readTheme,
  useUiStore,
} from "@/stores/uiStore";

function ThemeSync() {
  const syncTheme = useUiStore((s) => s.syncTheme);
  useEffect(() => {
    const preference = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => syncTheme(readTheme());
    const syncPronunciation = () =>
      useUiStore.setState({ pronunciationAudio: readPronunciationAudio() });
    const onStorage = (event: StorageEvent) => {
      sync();
      if (event.key === PRONUNCIATION_STORAGE_KEY || event.key === null) syncPronunciation();
    };
    sync();
    syncPronunciation();
    preference.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [syncTheme]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeSync />
        <ToastStack />
        {children}
      </MotionConfig>
    </QueryClientProvider>
  );
}

export function LearnerMotionPreference({ children }: { children: React.ReactNode }) {
  const { data: user } = useMeQuery();
  const animationsDisabled = user?.animations_enabled === false;

  useEffect(() => {
    document.documentElement.classList.toggle("animations-disabled", animationsDisabled);
    return () => document.documentElement.classList.remove("animations-disabled");
  }, [animationsDisabled]);

  return (
    <MotionConfig reducedMotion={animationsDisabled ? "always" : "user"}>{children}</MotionConfig>
  );
}
