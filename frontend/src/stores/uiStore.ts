"use client";

import { create } from "zustand";

export interface ToastMessage {
  id: string;
  title: string;
  tone: "green" | "blue" | "gold" | "red";
}

interface UiState {
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  toggleDarkMode: () => void;
  outOfHeartsOpen: boolean;
  setOutOfHeartsOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  darkMode: false,
  setDarkMode: (dark) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("duo_dark_mode", dark ? "1" : "0");
    }
    set({ darkMode: dark });
  },
  toggleDarkMode: () =>
    set((s) => {
      const next = !s.darkMode;
      if (typeof window !== "undefined") {
        localStorage.setItem("duo_dark_mode", next ? "1" : "0");
      }
      return { darkMode: next };
    }),
  outOfHeartsOpen: false,
  setOutOfHeartsOpen: (open) => set({ outOfHeartsOpen: open }),
  toasts: [],
  pushToast: (title, tone = "green") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts, { id, title, tone }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3600);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
