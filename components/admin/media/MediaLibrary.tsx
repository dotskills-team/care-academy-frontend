"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft, ChevronRight, CircleDashed, FileText, Image as ImageIcon, Images,
  LoaderCircle, Search, Trash2, TriangleAlert, Upload,
} from "lucide-react";
import { toast } from "sonner";
import StatTile, { type StatCardData } from "@/components/admin/ui/StatTile";
import { errorText } from "@/components/admin/content/FormShell";
import MediaDetails from "./MediaDetails";
import DeleteMediaDialog from "./DeleteMediaDialog";
import { fileExtension, formatSize } from "./mediaFormat";
import { useMediaList, useMediaMutations, useMediaStats } from "@/lib/admin/media";
import { MAX_FILES_PER_UPLOAD, MAX_MEDIA_BYTES, MEDIA_ACCEPT, type MediaItem } from "@/lib/api/adminMedia";
import { useCurrentUser } from "@/lib/auth/hooks";
import { assetUrl } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";

const LIMIT = 24;
const controlClass =
  "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-slate-700 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 sm:text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200";
const cardClass = "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
const pagerClass =
  "rounded-lg border border-slate-200 bg-white p-2.5 sm:p-2 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800";

export default function MediaLibrary() {
  const { data: me } = useCurrentUser();
  const isSuperAdmin = !!me && me.role.isSystem && me.role.name === "SUPER_ADMIN";
  // Only hides controls; the server enforces the same permissions
  const can = (action: string) => isSuperAdmin || !!me?.role.permissions.includes(`media:${action}`);
  const canUpload = can("create");

  const [page, setPage] = useState(1);
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState<MediaItem | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const list = useMediaList({ page, limit: LIMIT, type, searchTerm: debounced });
  const stats = useMediaStats();
  const { upload } = useMediaMutations();

  const items = list.data?.items ?? [];
  const meta = list.data?.meta;
  const error = list.error;
  const forbidden = error instanceof ApiError && error.status === 403;

  // Don't strand the user on a page that a delete or a filter change has emptied
  useEffect(() => {
    if (meta && !list.isPlaceholderData && page > 1 && page > meta.totalPage) {
      setPage(Math.max(1, meta.totalPage));
    }
  }, [meta, page, list.isPlaceholderData]);

  async function uploadFiles(files: File[]) {
    if (!files.length || upload.isPending) return;
    if (files.length > MAX_FILES_PER_UPLOAD) {
      toast.error(`Choose up to ${MAX_FILES_PER_UPLOAD} files at a time.`);
      return;
    }
    const tooBig = files.find((f) => f.size > MAX_MEDIA_BYTES);
    if (tooBig) {
      toast.error(`${tooBig.name} is larger than 10 MB.`);
      return;
    }
    try {
      const saved = await upload.mutateAsync(files);
      toast.success(saved.length === 1 ? "File uploaded" : `${saved.length} files uploaded`);
      // New files are first, so show them
      setType("");
      setSearch("");
      setDebounced("");
      setPage(1);
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  const s = stats.data;
  const cards: StatCardData[] = [
    { label: "Total Files", hint: s ? `${formatSize(s.totalSize)} stored` : "All files", value: s?.total ?? 0, icon: Images, tone: "indigo" },
    { label: "Images", hint: "Photos and graphics", value: s?.images ?? 0, icon: ImageIcon, tone: "emerald" },
    { label: "Documents", hint: "PDF and Office files", value: s?.documents ?? 0, icon: FileText, tone: "sky" },
    { label: "Unused", hint: "Not used by any content", value: s?.unused ?? 0, icon: CircleDashed, tone: "amber" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Media Library</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Every image and document uploaded to the website.
          </p>
        </div>
        {canUpload && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={upload.isPending}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-70 sm:w-auto"
          >
            <Upload className="h-4 w-4" /> Upload files
          </button>
        )}
      </div>

      {/* Stats are a nice-to-have: if they fail the list still works */}
      {!stats.isError && (
        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Statistics">
          {cards.map((card) => (
            <StatTile key={card.label} card={card} total={s?.total ?? 0} loading={stats.isPending} />
          ))}
        </section>
      )}

      {canUpload && (
        <div
          onDragOver={(e) => {
            e.preventDefault(); // without this the browser would open the dropped file
            setDragging(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            uploadFiles(Array.from(e.dataTransfer.files));
          }}
        >
          <input
            ref={input}
            type="file"
            multiple
            accept={MEDIA_ACCEPT}
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = ""; // allows picking the same file again
              uploadFiles(files);
            }}
          />
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={upload.isPending}
            className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 ${
              dragging
                ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
                : "border-slate-300 bg-white hover:border-brand-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-500/60"
            }`}
          >
            {upload.isPending ? (
              <>
                <LoaderCircle className="h-6 w-6 animate-spin text-brand-600 dark:text-brand-300" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Uploading…</span>
              </>
            ) : (
              <>
                <Upload className="h-6 w-6 text-brand-600 dark:text-brand-300" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Drag and drop files here, or <span className="text-brand-600 dark:text-brand-300">browse</span>
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Images, PDF, Word, Excel or PowerPoint. Up to {MAX_FILES_PER_UPLOAD} files, 10 MB each.
                </span>
              </>
            )}
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:flex sm:items-center">
        <div className="relative sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            // Brackets and the like would be read as a regular expression by the API search
            onChange={(e) => setSearch(e.target.value.replace(/[.*+?^${}()|[\]\\]/g, ""))}
            placeholder="Search by file name or description…"
            aria-label="Search files"
            className={`${controlClass} w-full pl-10`}
          />
        </div>
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by type"
          className={controlClass}
        >
          <option value="">All types</option>
          <option value="image">Images</option>
          <option value="document">Documents</option>
        </select>
      </div>

      {error && !list.data ? (
        <div className={`flex flex-col items-center gap-2 py-12 text-center ${cardClass}`}>
          <TriangleAlert className="h-8 w-8 text-amber-500" />
          <p className="px-4 text-sm text-slate-600 dark:text-slate-300">
            {forbidden ? "You don't have permission to view the media library." : error.message}
          </p>
          {!forbidden && (
            <button
              onClick={() => list.refetch()}
              className="mt-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Try again
            </button>
          )}
        </div>
      ) : list.isPending ? (
        <div className={`grid place-items-center py-20 ${cardClass}`} role="status" aria-label="Loading">
          <LoaderCircle className="h-7 w-7 animate-spin text-brand-600 dark:text-brand-400" />
        </div>
      ) : items.length === 0 ? (
        <p className={`py-14 text-center text-sm text-slate-500 dark:text-slate-400 ${cardClass}`}>
          {type || debounced ? "Nothing found." : "No files yet."}
        </p>
      ) : (
        <div className={list.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {items.map((item) => (
              <li key={item._id} className="relative min-w-0">
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`group block w-full overflow-hidden text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 dark:hover:border-brand-500/50 ${cardClass}`}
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
                  <span className="block p-2.5">
                    <span className="block truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{item.originalName}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">{formatSize(item.size)}</span>
                  </span>
                </button>
                {/* Beside the card button, not inside it. Always visible, for touch screens */}
                {can("delete") && (
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    aria-label={`Delete ${item.originalName}`}
                    title="Delete"
                    className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-lg bg-white/95 text-rose-600 shadow-md transition hover:bg-rose-600 hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/40 dark:bg-slate-900/95 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>

          {meta && meta.totalPage > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span>Page {meta.page} of {meta.totalPage} ({meta.total} in total)</span>
              <span className="flex shrink-0 gap-2">
                <button onClick={() => setPage((p) => p - 1)} disabled={page <= 1} aria-label="Previous page" className={pagerClass}>
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button onClick={() => setPage((p) => p + 1)} disabled={page >= meta.totalPage} aria-label="Next page" className={pagerClass}>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </span>
            </div>
          )}
        </div>
      )}

      {deleting && <DeleteMediaDialog key={deleting._id} item={deleting} onClose={() => setDeleting(null)} />}

      {selected && (
        <MediaDetails
          key={selected._id}
          item={selected}
          canUpdate={can("update")}
          canDelete={can("delete")}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
