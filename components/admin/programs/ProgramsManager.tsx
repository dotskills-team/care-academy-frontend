"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight, Ellipsis, ExternalLink, Eye, EyeOff, GraduationCap, LoaderCircle,
  Pencil, Plus, Search, Trash2, TriangleAlert, Upload,
} from "lucide-react";
import { toast } from "sonner";
import Dropdown, { menuItemClass } from "@/components/admin/layout/Dropdown";
import Modal from "@/components/admin/ui/Modal";
import ProgramFormModal from "./ProgramFormModal";
import ProgramImportModal from "./ProgramImportModal";
import ProgramStats from "./ProgramStats";
import { useAdminPrograms, useDeleteProgram, useUpdateProgram } from "@/lib/admin/programs";
import { useCurrentUser } from "@/lib/auth/hooks";
import { ApiError } from "@/lib/api/types";
import type { AdminProgram } from "@/lib/api/adminPrograms";

const LIMIT = 10;
const controlClass =
  "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200";
const cardClass = "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
const pagerClass =
  "rounded-lg border border-slate-200 bg-white p-2.5 sm:p-2 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800";

function PublishBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        published
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      {published ? "Published" : "Draft"}
    </span>
  );
}

function KindBadge({ kind }: { kind: AdminProgram["kind"] }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        kind === "level"
          ? "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
          : "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
      }`}
    >
      {kind === "level" ? "Study level" : "Subject category"}
    </span>
  );
}

function Avatar({ program }: { program: AdminProgram }) {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-xl dark:bg-slate-800" aria-hidden="true">
      {program.kind === "level" ? (
        <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-300" />
      ) : (
        program.icon || "📚"
      )}
    </span>
  );
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function ProgramsManager() {
  const { data: me } = useCurrentUser();
  const isSuperAdmin = !!me && me.role.isSystem && me.role.name === "SUPER_ADMIN";
  // Only hides controls; the server enforces the same permissions
  const can = (p: string) => isSuperAdmin || !!me?.role.permissions.includes(p);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<AdminProgram | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminProgram | null>(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const programs = useAdminPrograms({
    page,
    limit: LIMIT,
    searchTerm: debounced,
    kind: kind || undefined,
    isPublished: status || undefined,
  });
  const update = useUpdateProgram();
  const remove = useDeleteProgram();

  const rows = programs.data?.programs ?? [];
  const meta = programs.data?.meta;
  const error = programs.error;
  const forbidden = error instanceof ApiError && error.status === 403;

  // Don't strand the user on a page that a delete or a filter change has emptied
  useEffect(() => {
    if (meta && !programs.isPlaceholderData && page > 1 && page > meta.totalPage) {
      setPage(Math.max(1, meta.totalPage));
    }
  }, [meta, page, programs.isPlaceholderData]);

  const filterBy = (apply: (value: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    apply(e.target.value);
    setPage(1);
  };

  async function togglePublished(p: AdminProgram) {
    const next = !p.isPublished;
    try {
      await update.mutateAsync({ id: p._id, payload: { isPublished: next } });
      toast.success(`${p.name} ${next ? "published" : "unpublished"}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update it.");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting._id);
      toast.success(`${deleting.name} deleted`);
      setDeleting(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete it.");
    }
  }

  // Shared by the table rows and the mobile cards
  function renderActions(p: AdminProgram, up = false) {
    if (!p.isPublished && !can("program:update") && !can("program:delete")) return null;
    return (
      <Dropdown
        label={`Actions for ${p.name}`}
        width="w-52"
        up={up}
        buttonClassName="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        button={<Ellipsis className="h-5 w-5" />}
      >
        {can("program:update") && (
          <>
            <button type="button" onClick={() => setEditing(p)} className={menuItemClass}>
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button type="button" onClick={() => togglePublished(p)} className={menuItemClass}>
              {p.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {p.isPublished ? "Unpublish" : "Publish"}
            </button>
          </>
        )}
        {p.isPublished && (
          <a href="/programs" target="_blank" rel="noreferrer" className={menuItemClass}>
            <ExternalLink className="h-4 w-4" /> View on website
          </a>
        )}
        {can("program:delete") && (
          <button type="button" onClick={() => setDeleting(p)} className={`${menuItemClass} !text-rose-600 dark:!text-rose-400`}>
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        )}
      </Dropdown>
    );
  }

  const details = (p: AdminProgram) =>
    p.kind === "level" ? [p.description, p.subjects.join(", ")].filter(Boolean).join(" · ") || "—" : "—";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Study Programs</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage the study levels and subject categories shown on the website.
          </p>
        </div>
        {can("program:create") && (
          <div className="flex w-full gap-2 sm:w-auto">
            {/* An import can also change entries */}
            {can("program:update") && (
              <button
                onClick={() => setImporting(true)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:flex-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Upload className="h-4 w-4" /> Import CSV
              </button>
            )}
            <button
              onClick={() => setEditing("new")}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 sm:flex-none"
            >
              <Plus className="h-4 w-4" /> Add entry
            </button>
          </div>
        )}
      </div>

      <ProgramStats />

      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
        <div className="relative col-span-2 sm:min-w-[240px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            // Brackets and the like would be read as a regular expression by the API search
            onChange={(e) => setSearch(e.target.value.replace(/[.*+?^${}()|[\]\\]/g, ""))}
            placeholder="Search by name or subject…"
            aria-label="Search study programs"
            className={`${controlClass} w-full pl-10`}
          />
        </div>
        <select value={kind} onChange={filterBy(setKind)} aria-label="Filter by type" className={`${controlClass} min-w-0`}>
          <option value="">All types</option>
          <option value="level">Study levels</option>
          <option value="subject">Subject categories</option>
        </select>
        <select value={status} onChange={filterBy(setStatus)} aria-label="Filter by status" className={`${controlClass} min-w-0`}>
          <option value="">All statuses</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      {error && !programs.data ? (
        <div className={`flex flex-col items-center gap-2 py-12 text-center ${cardClass}`}>
          <TriangleAlert className="h-8 w-8 text-amber-500" />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {forbidden ? "You don't have permission to view study programs." : error.message}
          </p>
          {!forbidden && (
            <button
              onClick={() => programs.refetch()}
              className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try again
            </button>
          )}
        </div>
      ) : programs.isPending ? (
        <div className={`grid place-items-center py-20 ${cardClass}`} role="status" aria-label="Loading study programs">
          <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
        </div>
      ) : rows.length === 0 ? (
        <p className={`py-14 text-center text-sm text-slate-500 dark:text-slate-400 ${cardClass}`}>Nothing found.</p>
      ) : (
        <div className={programs.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {/* Cards on small screens, the table from lg up */}
          <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {rows.map((p) => (
              <li key={p._id} className={`min-w-0 p-4 shadow-sm ${cardClass}`}>
                <div className="flex items-start gap-3">
                  <Avatar program={p} />
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-slate-900 dark:text-slate-100">{p.name}</p>
                    {p.kind === "level" && (
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{details(p)}</p>
                    )}
                  </div>
                  <div className="-mr-1.5 -mt-1 shrink-0">{renderActions(p)}</div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <KindBadge kind={p.kind} />
                  <PublishBadge published={p.isPublished} />
                </div>
                <p className="mt-3 flex flex-wrap justify-between gap-x-3 border-t border-slate-100 pt-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span>Order {p.order}</span>
                  <span>Updated {formatDate(p.updatedAt)}</span>
                </p>
              </li>
            ))}
          </ul>

          <div className={`hidden overflow-x-auto shadow-sm lg:block ${cardClass}`}>
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-3 py-3.5">Type</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-3 py-3.5">Order</th>
                  <th className="px-3 py-3.5">Updated</th>
                  <th className="px-5 py-3.5 text-right"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((p, idx) => (
                  <tr key={p._id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-3">
                        <Avatar program={p} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-slate-900 dark:text-slate-100">{p.name}</span>
                          {p.kind === "level" && (
                            <span className="block max-w-xs truncate text-xs text-slate-500 dark:text-slate-400" title={details(p)}>
                              {details(p)}
                            </span>
                          )}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3.5"><KindBadge kind={p.kind} /></td>
                    <td className="px-3 py-3.5"><PublishBadge published={p.isPublished} /></td>
                    <td className="px-3 py-3.5 text-slate-600 dark:text-slate-400">{p.order}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-600 dark:text-slate-400">{formatDate(p.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end">
                        {renderActions(p, idx >= rows.length - 2 && rows.length > 3)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.totalPage > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span>Page {meta.page} of {meta.totalPage} ({meta.total} entries)</span>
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

      {editing && (
        <ProgramFormModal
          program={editing === "new" ? undefined : editing}
          defaultKind={kind === "subject" ? "subject" : "level"}
          onClose={() => setEditing(null)}
        />
      )}

      {importing && <ProgramImportModal onClose={() => setImporting(false)} />}

      {deleting && (
        <Modal title="Delete entry" onClose={() => !remove.isPending && setDeleting(null)}>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete <strong>{deleting.name}</strong>? It will be removed from the Study Programs page.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button
              onClick={() => setDeleting(null)}
              disabled={remove.isPending}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              disabled={remove.isPending}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-70"
            >
              {remove.isPending ? "Deleting…" : "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
