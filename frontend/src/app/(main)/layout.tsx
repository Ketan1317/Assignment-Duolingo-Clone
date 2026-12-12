import React from "react";

import { AppShell } from "@/components/layout/AppShell";
import { OutOfHeartsModal } from "@/components/modals/OutOfHeartsModal";

export default function MainGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppShell>{children}</AppShell>
      <OutOfHeartsModal />
    </>
  );
}
