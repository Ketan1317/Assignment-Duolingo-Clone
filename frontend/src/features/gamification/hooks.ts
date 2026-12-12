import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ProfileResponse } from "@/features/profile/types";
import { useUiStore } from "@/stores/uiStore";
import { gamificationApi } from "./api";
import type { AvatarConfig, UserSettingsUpdate } from "./types";

export function useMeQuery() {
  return useQuery({
    queryKey: ["me"],
    queryFn: gamificationApi.getMe,
    refetchInterval: ({ state }) => {
      const next = state.data?.next_heart_at;
      if (!next || state.error) return false;
      // The API stores UTC timestamps without a timezone suffix.
      const due = Date.parse(next.endsWith("Z") ? next : next + "Z");
      return Math.max(1000, due - Date.now());
    },
  });
}

export function useUpdateSettingsMutation(onSaved: () => void) {
  const pushToast = useUiStore((s) => s.pushToast);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UserSettingsUpdate) => gamificationApi.updateSettings(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      onSaved();
    },
    onError: (error) => pushToast(error.message, "red"),
  });
}

export function useUpdateAvatarMutation(onSaved: () => void) {
  const pushToast = useUiStore((s) => s.pushToast);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AvatarConfig) => gamificationApi.updateAvatar(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
      queryClient.setQueryData<ProfileResponse>(["profile"], (profile) =>
        profile ? { ...profile, user } : undefined,
      );
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      onSaved();
    },
    onError: (error) => pushToast(error.message, "red"),
  });
}

export function useRefillHeartsMutation(onSaved: () => void) {
  const pushToast = useUiStore((s) => s.pushToast);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (method: "gems" | "practice") => gamificationApi.refillHearts(method),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      onSaved();
    },
    onError: (error) => pushToast(error.message, "red"),
  });
}

export function useShiftDevClockMutation(onSaved: () => void) {
  const pushToast = useUiStore((s) => s.pushToast);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ offsetDays = 1, reset = false }: { offsetDays?: number; reset?: boolean }) =>
      gamificationApi.shiftDevClock(offsetDays, reset),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
      void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      onSaved();
    },
    onError: (error) => pushToast(error.message, "red"),
  });
}
