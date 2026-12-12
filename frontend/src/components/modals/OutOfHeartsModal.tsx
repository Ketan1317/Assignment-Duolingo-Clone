"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";

import { DuoMascot, GemIcon, HeartIcon } from "@/components/icons/DuoIcons";
import { DuoButton } from "@/components/ui/DuoButton";
import { api } from "@/lib/api";
import { useUiStore } from "@/stores/uiStore";

export function OutOfHeartsModal({
  open: forcedOpen,
  onClose: forcedClose,
}: {
  open?: boolean;
  onClose?: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const storeOpen = useUiStore((s) => s.outOfHeartsOpen);
  const setStoreOpen = useUiStore((s) => s.setOutOfHeartsOpen);
  const pushToast = useUiStore((s) => s.pushToast);

  const open = forcedOpen ?? storeOpen;
  const close = forcedClose ?? (() => setStoreOpen(false));

  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.getMe });

  const gemRefill = useMutation({
    mutationFn: () => api.refillHearts("gems"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      pushToast("Hearts refilled to 5!", "green");
      close();
    },
    onError: (err: Error) => {
      pushToast(err.message, "red");
    },
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.92, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 16 }}
            className="w-full max-w-md rounded-3xl border-2 border-[rgb(var(--color-swan))] bg-[rgb(var(--color-snow))] p-6 text-center shadow-2xl"
          >
            <div className="flex justify-center mb-2">
              <DuoMascot mood="sad" size={92} />
            </div>
            <div className="flex justify-center gap-1.5 mb-3">
              {[0, 1, 2, 3, 4].map((idx) => (
                <HeartIcon key={idx} filled={false} className="w-6 h-6" />
              ))}
            </div>
            <h2 className="text-2xl font-black text-[rgb(var(--color-black-text))] mb-2">
              You ran out of hearts!
            </h2>
            <p className="text-sm font-semibold text-[rgb(var(--color-wolf))] mb-6">
              Practice a short review session to earn a heart back, or refill all 5 hearts with 50 gems.
            </p>

            <div className="flex flex-col gap-3">
              <DuoButton
                variant="blue"
                fullWidth
                onClick={() => {
                  close();
                  router.push("/lesson/practice");
                }}
              >
                Practice to earn a heart
              </DuoButton>

              <DuoButton
                variant="green"
                fullWidth
                disabled={gemRefill.isPending || (me?.gems ?? 0) < 50}
                onClick={() => gemRefill.mutate()}
                className="gap-2"
              >
                <GemIcon className="w-5 h-5" />
                <span>Refill Full Hearts (50 Gems)</span>
              </DuoButton>

              <button
                type="button"
                onClick={close}
                className="mt-1 py-2 text-sm font-extrabold uppercase tracking-wider text-[rgb(var(--color-wolf))] hover:text-[rgb(var(--color-black-text))]"
              >
                No thanks
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
