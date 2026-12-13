"use client";

import { create } from "zustand";

export interface ToastMessage {
  id: string;
  title: string;
  tone: "green" | "blue" | "gold" | "red";
}

export type ThemePreference = "light" | "dark" | "system";
export const PRONUNCIATION_STORAGE_KEY = "duo_pronunciation_audio";

export function readPronunciationAudio(): boolean {
  try {
    return localStorage.getItem(PRONUNCIATION_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function readTheme(): ThemePreference {
  try {
    const theme = localStorage.getItem("duo_theme");
    if (theme === "light" || theme === "dark" || theme === "system") return theme;
    const legacy = localStorage.getItem("duo_dark_mode");
    return legacy === "1" ? "dark" : "light";
  } catch {
    return "light";
  }
}

interface UiState {
  pronunciationAudio: boolean;
  setPronunciationAudio: (enabled: boolean) => void;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  syncTheme: (theme: ThemePreference) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  toggleDarkMode: () => void;
  outOfHeartsOpen: boolean;
  setOutOfHeartsOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  pronunciationAudio: true,
  setPronunciationAudio: (enabled) => {
    set({ pronunciationAudio: enabled });
    try {
      localStorage.setItem(PRONUNCIATION_STORAGE_KEY, enabled ? "on" : "off");
    } catch {
      // The setting still applies to the current page.
    }
  },
  theme: "light",
  darkMode: false,
  syncTheme: (theme) => {
    const dark =
      theme === "dark" ||
      (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    set({ theme, darkMode: dark });
  },
  setTheme: (theme) => {
    try {
      localStorage.setItem("duo_theme", theme);
    } catch {
      // The selected theme still applies for this page.
    }
    get().syncTheme(theme);
  },
  setDarkMode: (dark) => get().setTheme(dark ? "dark" : "light"),
  toggleDarkMode: () => get().setDarkMode(!get().darkMode),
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
