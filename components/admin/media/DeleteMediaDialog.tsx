"use client";

import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/admin/ui/Modal";
import { errorText } from "@/components/admin/content/FormShell";
import { useMediaDetail, useMediaMutations } from "@/lib/admin/media";
import type { MediaItem } from "@/lib/api/adminMedia";

// The quick delete from a card. A file that content still uses cannot be deleted, so the
// usage is loaded first and shown instead of the confirm button.
export default function DeleteMediaDialog({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const detail = useMediaDetail(item._id);
  const { remove } = useMediaMutations();
  const usage = detail.data?.usage;
  const inUse = !!usage?.length;

  async function confirmDelete() {
    try {
      await remove.mutateAsync(item._id);
      toast.success("File deleted");
      onClose();
    } catch (e) {
      toast.error(errorText(e));
      // The file may have been put to use since this was opened
      detail.refetch();
    }
  }

  return (
    <Modal title="Delete file" onClose={() => !remove.isPending && onClose()}>
      <p className="break-words text-sm font-semibold text-slate-800 dark:text-slate-100">{item.originalName}</p>
      <div className="mt-2 text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
        {detail.isError ? (
          <p className="text-rose-600 dark:text-rose-400">
            {errorText(detail.error)}{" "}
            <button type="button" onClick={() => detail.refetch()} className="font-semibold underline">Try again</button>
          </p>
        ) : !usage ? (
          <p className="flex items-center gap-2">
            <LoaderCircle className="h-4 w-4 animate-spin text-brand-600 dark:text-brand-400" /> Checking where it is used…
          </p>
        ) : inUse ? (
          <>
            <p>It cannot be deleted because it is used here:</p>
            <ul className="mt-2 max-h-40 list-disc space-y-1 overflow-y-auto pl-5">
              {usage.map((u, i) => (
                <li key={i} className="break-words">{u.type}: {u.name}</li>
              ))}
            </ul>
            <p className="mt-2">Replace or remove it there first.</p>
          </>
        ) : (
          <p>It is not used by any content. Delete it? This cannot be undone.</p>
        )}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={remove.isPending}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {inUse ? "Close" : "Cancel"}
        </button>
        {!inUse && (
          <button
            type="button"
            onClick={confirmDelete}
            disabled={!usage || detail.isFetching || remove.isPending}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {remove.isPending ? "Deleting…" : "Delete file"}
          </button>
        )}
      </div>
    </Modal>
  );
}
