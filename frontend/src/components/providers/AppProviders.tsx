"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useUiStore } from "@/stores/uiStore";

function ThemeAndToasts() {
  const darkMode = useUiStore((s) => s.darkMode);
  const setDarkMode = useUiStore((s) => s.setDarkMode);
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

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

  const toneStyles: Record<string, string> = {
    green: "bg-[#58CC02] border-[#58A700] text-white",
    blue: "bg-[#1CB0F6] border-[#1899D6] text-white",
    gold: "bg-[#FFC700] border-[#E59800] text-[#3C3C3C]",
    red: "bg-[#FF4B4B] border-[#EA2B2B] text-white",
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            initial={{ opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.94 }}
            onClick={() => dismissToast(toast.id)}
            className={`pointer-events-auto px-4 py-3 rounded-2xl border-2 border-b-4 font-extrabold text-sm shadow-lg text-left ${toneStyles[toast.tone]}`}
          >
            {toast.title}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 10_000,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeAndToasts />
      {children}
    </QueryClientProvider>
  );
}
