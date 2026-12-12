import React from "react";

import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { lessonId } = await params;
  const { mode } = await searchParams;
  return (
    <LessonPlayer
      mode="standard"
      lessonId={Number(lessonId)}
      legendary={mode === "legendary"}
      levelJump={mode === "jump"}
    />
  );
}
