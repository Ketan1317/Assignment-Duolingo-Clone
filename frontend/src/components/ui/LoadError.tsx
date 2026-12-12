import { DuoButton } from "./DuoButton";

export function LoadError({ label, retry }: { label: string; retry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-[rgb(var(--color-swan))] p-8 text-center"
    >
      <h2 className="text-xl font-black mb-2">Unable to load {label}</h2>
      <p className="text-sm text-[rgb(var(--color-wolf))] mb-4">
        Check your connection and try again.
      </p>
      <DuoButton onClick={retry}>Retry</DuoButton>
    </div>
  );
}
