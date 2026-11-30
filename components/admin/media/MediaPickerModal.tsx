"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, CircleCheck, FileText, Images, LoaderCircle, Search } from "lucide-react";
import Modal from "@/components/admin/ui/Modal";
import { inputClass } from "@/components/admin/ui/FormControls";
import { useMediaList } from "@/lib/admin/media";
import type { MediaItem } from "@/lib/api/adminMedia";
import { assetUrl } from "@/lib/api/client";
import { fileExtension, formatSize } from "./mediaFormat";

const LIMIT = 18;
const pagerClass =
  "rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800";

// Picks one file that is already in the media library. It opens on top of a content form.
export default function MediaPickerModal({
  type,
  onSelect,
  onClose,
}: {
  type: "image" | "document";
  onSelect: (item: MediaItem) => void;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<MediaItem | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  // Escape must close only this picker. Stopping it in the capture phase keeps it from
  // reaching the listener of the form modal underneath.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const list = useMediaList({ page, limit: LIMIT, type, searchTerm: debounced });
  const items = list.data?.items ?? [];
  const meta = list.data?.meta;
  const noun = type === "image" ? "image" : "document";

  // Rendered on <body>: inside the form's DOM, Enter in the search box would submit it
  return createPortal(
    <Modal
      title={`Choose ${type === "image" ? "an image" : "a document"}`}
      subtitle="From the media library"
      icon={<Images className="h-5 w-5" />}
      size="max-w-3xl"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 basis-full truncate text-xs text-slate-500 sm:flex-1 sm:basis-0 dark:text-slate-400" aria-live="polite">
            {selected ? selected.originalName : `Select ${type === "image" ? "an image" : "a document"}.`}
          </p>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => selected && onSelect(selected)}
              disabled={!selected}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              Use this {noun}
            </button>
          </div>
        </div>
      }
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 mt-[3px] h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          // Brackets and the like would be read as a regular expression by the API search
          onChange={(e) => setSearch(e.target.value.replace(/[.*+?^${}()|[\]\\]/g, ""))}
          placeholder="Search by file name or description…"
          aria-label="Search the media library"
          className={`${inputClass} !pl-10`}
          autoFocus
        />
      </div>

      <div className="mt-4 min-h-[16rem]">
        {list.isError && !list.data ? (
          <p className="py-14 text-center text-sm text-slate-600 dark:text-slate-300">
            {list.error.message}{" "}
            <button type="button" onClick={() => list.refetch()} className="font-semibold underline">Try again</button>
          </p>
        ) : list.isPending ? (
          <div className="grid place-items-center py-20" role="status" aria-label="Loading">
            <LoaderCircle className="h-7 w-7 animate-spin text-brand-600 dark:text-brand-400" />
          </div>
        ) : items.length === 0 ? (
          <p className="py-14 text-center text-sm text-slate-500 dark:text-slate-400">
            {debounced ? "Nothing found." : `There are no ${noun}s in the library yet.`}
          </p>
        ) : (
          <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 ${list.isPlaceholderData ? "opacity-60" : ""}`}>
            {items.map((item) => {
              const active = selected?._id === item._id;
              return (
                <li key={item._id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    onDoubleClick={() => onSelect(item)}
                    aria-pressed={active}
                    className={`relative block w-full overflow-hidden rounded-xl border bg-white text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 dark:bg-slate-900 ${
                      active
                        ? "border-brand-500 ring-2 ring-brand-500"
                        : "border-slate-200 hover:border-brand-300 dark:border-slate-700 dark:hover:border-brand-500/50"
                    }`}
                  >
                    <span className="grid aspect-square place-items-center overflow-hidden bg-slate-100 dark:bg-slate-800">
                      {item.type === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={assetUrl(item.thumbnailUrl || item.url)} alt={item.alt || item.originalName} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex flex-col items-center gap-1.5 text-slate-500 dark:text-slate-400">
                          <FileText className="h-10 w-10" />
                          <span className="text-xs font-bold">{fileExtension(item.url)}</span>
                        </span>
                      )}
                    </span>
                    {active && (
                      <CircleCheck className="absolute right-1.5 top-1.5 h-6 w-6 rounded-full bg-brand-600 text-white" aria-hidden="true" />
                    )}
                    <span className="block p-2">
                      <span className="block truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{item.originalName}</span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">{formatSize(item.size)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {meta && meta.totalPage > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
          <span>Page {meta.page} of {meta.totalPage}</span>
          <span className="flex gap-2">
            <button type="button" onClick={() => setPage((p) => p - 1)} disabled={page <= 1} aria-label="Previous page" className={pagerClass}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setPage((p) => p + 1)} disabled={page >= meta.totalPage} aria-label="Next page" className={pagerClass}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </span>
        </div>
      )}
    </Modal>,
    document.body,
  );
}
