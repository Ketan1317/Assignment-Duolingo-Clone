import type { LucideIcon } from "lucide-react";

export function WelcomeMascot({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div aria-hidden="true" className="relative size-20 shrink-0 sm:size-24">
      <svg viewBox="0 0 100 100" className="size-full">
        <circle cx="50" cy="50" r="46" fill="currentColor" opacity=".14" />
        <ellipse cx="47" cy="82" rx="25" ry="4" fill="currentColor" opacity=".2" />
        <path
          d="M37 73v7m17-7v7"
          stroke="rgb(var(--color-fox))"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M29 52c-9 0-17-7-18-15-6 12 0 27 15 29h10Z" fill="rgb(var(--color-unit-teal))" />
        <path
          d="M24 51c0-17 11-29 27-29 16 0 27 10 27 25 0 20-12 30-30 30-15 0-24-9-24-26Z"
          fill="rgb(var(--color-unit-teal))"
        />
        <path
          d="M40 25c-2-7 1-12 5-15 0 6 3 10 6 13m1 0c3-6 8-8 13-8-2 5-4 8-8 11"
          fill="rgb(var(--color-unit-teal))"
        />
        <path
          d="M31 59c3-8 11-11 19-11s16 4 19 11c-4 10-12 14-22 14-8 0-13-5-16-14Z"
          fill="white"
          opacity=".32"
        />
        <circle cx="47" cy="41" r="7" fill="white" />
        <circle cx="65" cy="41" r="7" fill="white" />
        <circle cx="49" cy="42" r="3" fill="black" opacity=".8" />
        <circle cx="67" cy="42" r="3" fill="black" opacity=".8" />
        <path d="m52 49 16 1-9 9Z" fill="rgb(var(--color-bee))" />
      </svg>
      <span className="absolute right-0 bottom-1 grid size-8 place-items-center rounded-full border-2 border-[rgb(var(--color-snow))] bg-[rgb(var(--color-polar))] sm:size-9">
        <Icon size={18} strokeWidth={2.5} />
      </span>
    </div>
  );
}
