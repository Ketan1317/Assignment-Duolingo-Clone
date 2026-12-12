"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import React, { useEffect, useState } from "react";

import { ToastStack } from "@/components/ui/Toast";
import { readTheme, useUiStore } from "@/stores/uiStore";

function ThemeSync() {
  const syncTheme = useUiStore((s) => s.syncTheme);
  useEffect(() => {
    const preference = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => syncTheme(readTheme());
    sync();
    preference.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      preference.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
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
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <ThemeSync />
        <ToastStack />
        {children}
      </QueryClientProvider>
    </MotionConfig>
  );
}
