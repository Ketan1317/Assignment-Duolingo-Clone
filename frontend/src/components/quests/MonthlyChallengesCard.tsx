import Link from "next/link";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";

export function MonthlyChallengesCard() {
  return (
    <section className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg leading-tight font-black">Monthly challenges</h2>
          <p className="mt-2 text-sm leading-snug font-semibold text-[rgb(var(--color-wolf))]">
            Coming soon. Complete monthly goals to earn badges.
          </p>
        </div>
        <ArtworkIcon name="quest-sidecard" className="h-auto w-16 shrink-0" />
      </div>
      <Link
        href="/learn"
        className="mt-4 flex min-h-11 items-center justify-center rounded-xl border-2 border-b-4 border-[rgb(var(--color-swan))] px-3 py-2 text-sm font-black text-[rgb(var(--color-black-text))] hover:bg-[rgb(var(--color-polar))] active:translate-y-px"
      >
        Start a lesson
      </Link>
    </section>
  );
}
