"use client";

import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useRef, useState } from "react";

import { UnitSection } from "@/components/path/UnitSection";
import { api } from "@/lib/api";

export default function LearnPage() {
  const { data: path, isLoading, isError, refetch } = useQuery({
    queryKey: ["path"],
    queryFn: api.getPath,
  });
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.getMe });

  const [openLessonId, setOpenLessonId] = useState<number | null>(null);
  const scrolledRef = useRef(false);

  useEffect(() => {
    if (!path || scrolledRef.current) return;
    const activeEl = document.querySelector('[data-active-node="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "center" });
      scrolledRef.current = true;
    }
  }, [path]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 rounded-2xl bg-[rgb(var(--color-swan))]" />
        <div className="flex flex-col items-center gap-6 py-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-[70px] h-[65px] rounded-full bg-[rgb(var(--color-swan))]" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !path) {
    return (
      <div className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-8 text-center">
        <h2 className="text-xl font-black mb-2">Unable to load your Spanish path</h2>
        <p className="text-sm text-[rgb(var(--color-wolf))] mb-4">
          Make sure the FastAPI backend is running on port 8000.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="duo-btn-3d px-6 h-11 bg-[rgb(var(--color-macaw))] text-white border-b-4 border-[rgb(var(--color-whale))]"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div onClick={() => openLessonId !== null && setOpenLessonId(null)}>
      {path.units.map((unit) => (
        <div key={unit.id} onClick={(e) => e.stopPropagation()}>
          <UnitSection
            unit={unit}
            openLessonId={openLessonId}
            setOpenLessonId={setOpenLessonId}
            userHearts={me?.hearts ?? 5}
          />
        </div>
      ))}
    </div>
  );
}
