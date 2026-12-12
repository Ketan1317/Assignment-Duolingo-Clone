"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import React, { useEffect, useState } from "react";

import { ToastStack } from "@/components/ui/Toast";
import { useUiStore } from "@/stores/uiStore";

function ThemeSync() {
  const darkMode = useUiStore((s) => s.darkMode);
  const setDarkMode = useUiStore((s) => s.setDarkMode);

  useEffect(() => {
    const saved = localStorage.getItem("duo_dark_mode");
    if (saved === "0") {
      setDarkMode(false);
    } else if (saved === "1") {
      setDarkMode(true);
    }
  }, [setDarkMode]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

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
