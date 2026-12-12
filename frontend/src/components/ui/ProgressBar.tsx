"use client";

import React from "react";

interface ProgressBarProps {
  percent: number;
  barColor?: string;
  trackClassName?: string;
  heightClassName?: string;
  ariaLabel?: string;
}

export function ProgressBar({
  percent,
  barColor = "rgb(var(--color-owl))",
  trackClassName = "bg-[rgb(var(--color-swan))]",
  heightClassName = "h-4",
  ariaLabel = "Progress",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={`relative w-full ${heightClassName} rounded-full ${trackClassName} overflow-hidden`}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out relative"
        style={{ width: `${clamped}%`, backgroundColor: barColor }}
      >
        {clamped > 6 && <span className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/30" />}
      </div>
    </div>
  );
}
