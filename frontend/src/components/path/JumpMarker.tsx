export function JumpMarker({ color, label = "Jump here?" }: { color: string; label?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ color }}
      className="pointer-events-none absolute bottom-full left-1/2 z-10 -mb-1 -translate-x-1/2 rounded-xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] px-3 py-1 text-xs font-black tracking-wide whitespace-nowrap uppercase after:absolute after:top-full after:left-1/2 after:size-2.5 after:-translate-x-1/2 after:-translate-y-1/2 after:rotate-45 after:border-r-2 after:border-b-2 after:border-[rgb(var(--color-swan))] after:bg-[rgb(var(--color-snow))]"
    >
      {label}
    </span>
  );
}
