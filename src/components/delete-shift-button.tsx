"use client";

import { useTransition } from "react";
import { toast } from "sonner";

export function DeleteShiftButton({
  deleteAction
}: {
  deleteAction: () => Promise<{ ok: boolean; message: string }>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => {
        const ok = confirm("Delete this shift? This cannot be undone.");
        if (!ok) return;

        startTransition(async () => {
          toast.loading("Deleting shift…", { id: "delete-shift" });
          const res = await deleteAction();
          if (res.ok) toast.success(res.message, { id: "delete-shift" });
          else toast.error(res.message, { id: "delete-shift" });
        });
      }}
      className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-60"
      disabled={pending}
      title="Delete shift"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
