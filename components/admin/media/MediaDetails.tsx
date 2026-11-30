"use client";

import { useEffect, useState } from "react";
import { Copy, ExternalLink, FileText, LoaderCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/admin/ui/Modal";
import { Field, inputClass } from "@/components/admin/ui/FormControls";
import { errorText } from "@/components/admin/content/FormShell";
import { formatDate } from "@/components/admin/content/parts";
import { useMediaDetail, useMediaMutations } from "@/lib/admin/media";
import type { MediaItem } from "@/lib/api/adminMedia";
import { assetUrl } from "@/lib/api/client";
import { fileExtension, formatSize } from "./mediaFormat";

const secondaryButton =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";
const panelClass =
  "rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900";

// One file: preview, facts, alt text, where it is used, and delete.
export default function MediaDetails({
  item,
  canUpdate,
  canDelete,
  onClose,
}: {
  item: MediaItem;
  canUpdate: boolean;
  canDelete: boolean;
  onClose: () => void;
}) {
  const detail = useMediaDetail(item._id);
  const { updateAlt, remove } = useMediaMutations();
  const [alt, setAlt] = useState(item.alt ?? "");
  const [savedAlt, setSavedAlt] = useState(item.alt ?? "");
  const [confirming, setConfirming] = useState(false);

  // The list row can be older than the server's copy
  const freshAlt = detail.data ? detail.data.alt ?? "" : null;
  useEffect(() => {
    if (freshAlt === null) return;
    setAlt((current) => (current === savedAlt ? freshAlt : current));
    setSavedAlt(freshAlt);
    // Only when the server's value changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freshAlt]);

  const usage = detail.data?.usage;
  const inUse = !!usage?.length;
  const url = assetUrl(item.url);

  async function copyLink() {
    try {
      // With the production proxy the path is relative, so add this site's origin
      await navigator.clipboard.writeText(new URL(url, window.location.origin).href);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link. Open the file and copy it from the address bar.");
    }
  }

  async function saveAlt() {
    try {
      await updateAlt.mutateAsync({ id: item._id, alt: alt.trim() });
      setSavedAlt(alt.trim());
      setAlt(alt.trim());
      toast.success("Description saved");
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  async function confirmDelete() {
    try {
      await remove.mutateAsync(item._id);
      toast.success("File deleted");
      onClose();
    } catch (e) {
      toast.error(errorText(e));
      setConfirming(false);
      // The file may have been put to use since this was opened
      detail.refetch();
    }
  }

  const facts = [
    ["Type", fileExtension(item.url)],
    ["Size", formatSize(item.size)],
    ...(item.width && item.height ? [["Dimensions", `${item.width} × ${item.height}`]] : []),
    ["Uploaded", formatDate(item.createdAt)],
    ["Uploaded by", item.uploadedBy?.name ?? "Unknown"],
  ];

  return (
    <Modal
      title="File details"
      subtitle={item.originalName}
      icon={<FileText className="h-5 w-5" />}
      size="max-w-2xl"
      onClose={() => !remove.isPending && onClose()}
      footer={
        confirming ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">Delete this file? This cannot be undone.</p>
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={() => setConfirming(false)} disabled={remove.isPending} className={secondaryButton}>
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={remove.isPending}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-70"
              >
                {remove.isPending ? "Deleting…" : "Delete file"}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {canDelete ? (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                // Until the usage is known the file is not offered for deleting
                disabled={!usage || inUse || detail.isFetching}
                className={`${secondaryButton} !text-rose-600 dark:!text-rose-400`}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={copyLink} className={secondaryButton}>
                <Copy className="h-4 w-4" /> Copy link
              </button>
              <a href={url} target="_blank" rel="noreferrer" className={secondaryButton}>
                <ExternalLink className="h-4 w-4" /> Open
              </a>
            </div>
          </div>
        )
      }
    >
      <div className="space-y-4">
        <div className="grid h-56 place-items-center overflow-hidden rounded-2xl bg-slate-100 sm:h-72 dark:bg-slate-800">
          {item.type === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={savedAlt || item.originalName} className="h-full w-full object-contain" />
          ) : (
            <span className="flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400">
              <FileText className="h-14 w-14" />
              <span className="text-sm font-semibold">{fileExtension(item.url)} document</span>
            </span>
          )}
        </div>

        <dl className={`grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 ${panelClass}`}>
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
              <dd className="break-words font-medium text-slate-800 dark:text-slate-100">{value}</dd>
            </div>
          ))}
        </dl>

        <div className={panelClass}>
          <Field label="Description (alt text)" counter={`${alt.length}/200`} hint="Helps you find the file with search. It does not change any text on the website.">
            <input value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} disabled={!canUpdate} className={inputClass} />
          </Field>
          {canUpdate && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={saveAlt}
                disabled={updateAlt.isPending || alt.trim() === savedAlt}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
              >
                {updateAlt.isPending ? "Saving…" : "Save description"}
              </button>
            </div>
          )}
        </div>

        <div className={panelClass}>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Used in</h3>
          {detail.isError ? (
            <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">
              {errorText(detail.error)}{" "}
              <button type="button" onClick={() => detail.refetch()} className="font-semibold underline">Try again</button>
            </p>
          ) : !usage ? (
            <LoaderCircle className="mt-2 h-5 w-5 animate-spin text-brand-600 dark:text-brand-400" aria-label="Loading" />
          ) : inUse ? (
            <>
              <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200">
                {usage.map((u, i) => (
                  <li key={i} className="break-words">
                    <span className="text-slate-500 dark:text-slate-400">{u.type}:</span> {u.name}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                It cannot be deleted while it is used. Replace or remove it there first.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Not used by any content.</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
