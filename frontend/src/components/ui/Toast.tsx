"use client";

import { AnimatePresence, motion } from "motion/react";
import React from "react";

import { useUiStore } from "@/stores/uiStore";

const TONE_CLASSES: Record<string, string> = {
  green: "bg-[rgb(var(--color-owl))] border-[rgb(var(--color-tree-frog))] text-white",
  blue: "bg-[rgb(var(--color-macaw))] border-[rgb(var(--color-whale))] text-white",
  gold: "bg-[rgb(var(--color-bee))] border-[rgb(var(--color-fox))] text-[#777777]",
  red: "bg-[rgb(var(--color-cardinal))] border-[rgb(var(--color-fire-ant))] text-white",
};

export function ToastStack() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            initial={{ opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.94 }}
            onClick={() => dismissToast(toast.id)}
            className={`pointer-events-auto px-4 py-3 rounded-2xl border-2 border-b-4 font-extrabold text-sm shadow-lg text-left ${TONE_CLASSES[toast.tone]}`}
          >
            {toast.title}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
