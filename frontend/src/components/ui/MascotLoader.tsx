import Image from "next/image";
import { Music2, Music3 } from "lucide-react";

export function MascotLoader({
  label = "Loading…",
  fullScreen = false,
  tip,
}: {
  label?: string;
  fullScreen?: boolean;
  tip?: string;
}) {
  return (
    <div
      role="status"
      className={`grid place-content-center justify-items-center gap-4 px-5 py-10 text-center ${fullScreen ? "min-h-dvh" : "min-h-72"}`}
    >
      <div className="relative px-3 pt-4" aria-hidden="true">
        <Music2 className="absolute top-1 right-1 size-4 rotate-12 text-[rgb(var(--color-macaw))]" />
        <Music3 className="absolute top-0 right-7 size-3 -rotate-12 text-[rgb(var(--color-beetle))]" />
        <Image
          src="/mascot.png"
          alt=""
          width={134}
          height={106}
          loading="eager"
          className="h-auto motion-safe:animate-bounce motion-safe:[animation-duration:1.5s]"
        />
      </div>
      <p className="text-sm font-black tracking-wide text-[rgb(var(--color-wolf))]">{label}</p>
      {tip && <p className="max-w-xs text-sm font-semibold">{tip}</p>}
    </div>
  );
}
