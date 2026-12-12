"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

import { AvatarEditor } from "@/components/avatar/AvatarEditor";
import { DEFAULT_AVATAR_CONFIG } from "@/components/avatar/avatarOptions";
import { LoadError } from "@/components/ui/LoadError";
import { MascotLoader } from "@/components/ui/MascotLoader";
import { useMeQuery, useUpdateAvatarMutation } from "@/features/gamification/hooks";
import { useUiStore } from "@/stores/uiStore";

export default function AvatarSettingsPage() {
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);
  const { data: me, isLoading, isError, refetch } = useMeQuery();

  const updateAvatarMutation = useUpdateAvatarMutation(() => {
    pushToast("Avatar saved!", "green");
    router.push("/profile");
  });

  if (isError) return <LoadError label="the avatar editor" retry={() => void refetch()} />;
  if (isLoading || !me) return <MascotLoader label="Loading avatar studio…" />;

  const savedKey = me.avatar_config ? JSON.stringify(me.avatar_config) : "default";

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <Link
          href="/profile"
          aria-label="Back to profile"
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))] hover:text-[rgb(var(--color-black-text))] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-black">
          {me.avatar_config ? "Edit avatar" : "Create avatar"}
        </h1>
      </header>

      <AvatarEditor
        key={savedKey}
        savedAvatar={me.avatar_config}
        initialConfig={me.avatar_config ?? DEFAULT_AVATAR_CONFIG}
        isSaving={updateAvatarMutation.isPending}
        onSave={(config) => updateAvatarMutation.mutate(config)}
      />
    </div>
  );
}
