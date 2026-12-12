"use client";

import Image from "next/image";
import { useState } from "react";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";

export function ProfileFamilyCard() {
  const [view, setView] = useState<"Following" | "Followers">("Following");

  return (
    <div className="space-y-4">
      <section
        aria-label="Learning connections"
        className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))]"
      >
        <div
          role="group"
          aria-label="Connection view"
          className="grid grid-cols-2 border-b border-[rgb(var(--color-swan))]"
        >
          {(["Following", "Followers"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className="cursor-pointer border-b-2 border-transparent px-2 py-3 text-sm font-black text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))] aria-pressed:border-[rgb(var(--color-macaw))] aria-pressed:text-[rgb(var(--color-black-text))]"
            >
              {option}
            </button>
          ))}
        </div>
        <div className="p-4 text-center sm:p-5">
          <Image
            src="/profile-family.svg"
            alt=""
            width={640}
            height={296}
            className="mx-auto h-auto w-full max-w-72"
          />
          <p className="mt-3 text-sm font-bold text-[rgb(var(--color-wolf))]" aria-live="polite">
            {view === "Following"
              ? "Following other learners is coming soon."
              : "Your followers will appear here when connections are available."}
          </p>
        </div>
      </section>
      <section className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-black">Add friends</h2>
          <span className="text-xs font-bold text-[rgb(var(--color-wolf))]">Coming soon</span>
        </div>
        <ul className="mt-2 divide-y divide-[rgb(var(--color-swan))]">
          <li className="flex items-center gap-3 py-2 text-sm font-bold">
            <ArtworkIcon name="profile-search" className="size-8 shrink-0" />
            Find friends
          </li>
          <li className="flex items-center gap-3 pt-2 text-sm font-bold">
            <ArtworkIcon name="profile-invite" className="size-8 shrink-0" />
            Invite friends
          </li>
        </ul>
      </section>
    </div>
  );
}
