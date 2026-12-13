"use client";

import { Check, RotateCcw, Volume2, X } from "lucide-react";

import { Modal } from "@/components/ui/Modal";
import type { ReviewItem } from "@/features/lesson/lessonReducer";
import { speakSpanish } from "@/lib/sound";
import { useUiStore } from "@/stores/uiStore";

export function LessonReviewModal({
  items,
  open,
  onClose,
}: {
  items: ReviewItem[];
  open: boolean;
  onClose: () => void;
}) {
  const pronunciationAudio = useUiStore((state) => state.pronunciationAudio);
  const pushToast = useUiStore((state) => state.pushToast);
  const correct = items.filter((item) => item.correct).length;
  const missed = items.length - correct;

  return (
    <Modal open={open} onClose={onClose} maxWidthClassName="max-w-lg" ariaLabel="Answer review">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Answer review</h2>
          <p className="mt-0.5 text-sm font-bold text-[rgb(var(--color-wolf))]">
            {correct} correct · {missed} missed
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close review"
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-[rgb(var(--color-wolf))] hover:bg-[rgb(var(--color-polar))]"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </header>
      <ol className="max-h-[55dvh] overflow-y-auto overscroll-contain rounded-xl border-2 border-[rgb(var(--color-swan))] divide-y divide-[rgb(var(--color-swan))]">
        {items.map((item, index) => {
          const StatusIcon = item.correct ? Check : RotateCcw;
          return (
            <li key={index} className="flex items-start gap-3 p-3 sm:p-4">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-lg ${item.correct ? "bg-[rgb(var(--color-sea-sponge))] text-[rgb(var(--color-tree-frog))]" : "bg-[rgb(var(--color-walking-fish))] text-[rgb(var(--color-cardinal))]"}`}
              >
                <StatusIcon aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0 flex-1 break-words">
                <p className="text-xs font-black text-[rgb(var(--color-wolf))]">
                  {item.correct ? "Correct" : "Missed"}
                </p>
                {item.prompt && <p className="mt-1 text-sm font-bold">{item.prompt}</p>}
                {!item.correct && item.selectedWord && (
                  <p className="mt-1 text-sm text-[rgb(var(--color-wolf))]">
                    You chose{" "}
                    <span lang="es" className="font-bold">
                      {item.selectedWord}
                    </span>
                  </p>
                )}
                <p className="mt-1 font-black">
                  {!item.correct && <span className="mr-1 text-sm font-bold">Answer</span>}
                  <span lang={item.audioText ? "es" : undefined}>{item.solution}</span>
                </p>
              </div>
              {item.audioText && pronunciationAudio && (
                <button
                  type="button"
                  aria-label={`Replay audio for answer ${index + 1}`}
                  onClick={() =>
                    speakSpanish(item.audioText, pronunciationAudio, false, () =>
                      pushToast("Pronunciation audio is unavailable on this device.", "blue"),
                    )
                  }
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-[rgb(var(--color-macaw))] hover:bg-[rgb(var(--color-iguana))]"
                >
                  <Volume2 aria-hidden="true" className="size-5" />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </Modal>
  );
}
