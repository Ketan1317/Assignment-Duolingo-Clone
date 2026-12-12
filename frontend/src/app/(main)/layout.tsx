import React from "react";

import { AppShell } from "@/components/layout/AppShell";
import { OutOfHeartsModal } from "@/components/modals/OutOfHeartsModal";
import { LearnerMotionPreference } from "@/components/providers/AppProviders";

export default function MainGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LearnerMotionPreference>
        <AppShell>{children}</AppShell>
        <OutOfHeartsModal />
      </LearnerMotionPreference>
    </>
  );
}
