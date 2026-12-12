import Image from "next/image";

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
    </section>
  );
}
