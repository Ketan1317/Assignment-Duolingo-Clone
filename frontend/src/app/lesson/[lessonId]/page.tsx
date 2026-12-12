import React from "react";

import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  return <LessonPlayer mode="standard" lessonId={Number(lessonId)} />;
}
