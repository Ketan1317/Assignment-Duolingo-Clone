import React from "react";

import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export default async function PracticeLessonPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  return <LessonPlayer mode="practice" timed={mode === "timed"} />;
}
