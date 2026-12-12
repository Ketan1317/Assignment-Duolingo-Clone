import Image from "next/image";

import { ArtworkIcon } from "@/components/icons/ArtworkIcon";

export function ProfileFamilyCard() {
  return (
    <section className="rounded-2xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-polar))] p-4">
      <h2 className="text-lg font-black text-[rgb(var(--color-black-text))]">Learning together</h2>
      <Image
        src="/profile-family.svg"
        alt=""
        width={640}
        height={296}
        className="mx-auto my-4 h-auto w-full max-w-64"
      />
      <p className="text-center text-sm font-bold text-[rgb(var(--color-wolf))]">
        Friends and following are coming soon.
      </p>
      <ul className="mt-4 divide-y divide-[rgb(var(--color-swan))] border-t border-[rgb(var(--color-swan))]">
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
  );
}
