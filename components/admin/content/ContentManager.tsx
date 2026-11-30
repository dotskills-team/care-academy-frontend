"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight, Ellipsis, ExternalLink, Eye, EyeOff, LoaderCircle,
  Pencil, Plus, Search, Trash2, TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import Dropdown, { menuItemClass } from "@/components/admin/layout/Dropdown";
import Modal from "@/components/admin/ui/Modal";
import StatTile, { type StatCardData } from "@/components/admin/ui/StatTile";
import { errorText } from "./FormShell";
import { useResourceList, useResourceMutations, useResourceStats } from "@/lib/admin/resources";
import { useCurrentUser } from "@/lib/auth/hooks";
import { ApiError } from "@/lib/api/types";
import type { AdminApi, AdminRecord, BaseStats } from "@/lib/api/adminResources";

const LIMIT = 10;
const controlClass =
  "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-slate-700 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 sm:text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200";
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

export interface Column<T> {
  header: string;
  render: (item: T) => React.ReactNode;
}

interface Props<T extends AdminRecord, S extends BaseStats, P extends object> {
  client: AdminApi<T, S, P>;
  /** Permission resource, e.g. "faq" */
  resource: string;
  title: string;
  description: string;
  /** Singular and lower case, e.g. "download" */
  noun: string;
  sort: string;
  searchPlaceholder: string;
  filters?: { param: string; label: string; all: string; options: { value: string; label: string }[] }[];
  statCards: (stats: S | undefined) => StatCardData[];
  itemName: (item: T) => string;
  /** The first column: image or icon with the name */
  renderMain: (item: T) => React.ReactNode;
  columns: Column<T>[];
  /** Where a published record shows on the website */
  viewHref: (item: T) => string;
  renderForm: (item: T | undefined, onClose: () => void) => React.ReactNode;
}

// List, search, filters, publish and delete for one kind of website content.
export default function ContentManager<T extends AdminRecord, S extends BaseStats, P extends object>({
  client, resource, title, description, noun, sort, searchPlaceholder, filters = [],
  statCards, itemName, renderMain, columns, viewHref, renderForm,
}: Props<T, S, P>) {
  const { data: me } = useCurrentUser();
  const isSuperAdmin = !!me && me.role.isSystem && me.role.name === "SUPER_ADMIN";
  // Only hides controls; the server enforces the same permissions
  const can = (action: string) => isSuperAdmin || !!me?.role.permissions.includes(`${resource}:${action}`);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<T | "new" | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const list = useResourceList(client, {
    page,
    limit: LIMIT,
    sort,
    searchTerm: debounced,
    filters: { ...selected, isPublished: status },
  });
  const stats = useResourceStats(client);
  const { update, remove } = useResourceMutations(client);

  const rows: T[] = list.data?.items ?? [];
  const meta = list.data?.meta;
  const error = list.error;
  const forbidden = error instanceof ApiError && error.status === 403;

  // Don't strand the user on a page that a delete or a filter change has emptied
  useEffect(() => {
    if (meta && !list.isPlaceholderData && page > 1 && page > meta.totalPage) {
      setPage(Math.max(1, meta.totalPage));
    }
  }, [meta, page, list.isPlaceholderData]);

  async function togglePublished(item: T) {
    const isPublished = !item.isPublished;
    try {
      // Every payload type of these modules accepts isPublished
      await update.mutateAsync({ id: item._id, payload: { isPublished } as unknown as P });
      toast.success(`${itemName(item)} ${isPublished ? "published" : "unpublished"}`);
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting._id);
      toast.success(`${itemName(deleting)} deleted`);
      setDeleting(null);
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  // Shared by the table rows and the mobile cards
  function renderActions(item: T, up = false) {
    if (!item.isPublished && !can("update") && !can("delete")) return null;
    return (
      <Dropdown
        label={`Actions for ${itemName(item)}`}
        width="w-52"
        up={up}
        buttonClassName="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        button={<Ellipsis className="h-5 w-5" />}
      >
        {can("update") && (
          <>
            <button type="button" onClick={() => setEditing(item)} className={menuItemClass}>
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button type="button" onClick={() => togglePublished(item)} className={menuItemClass}>
              {item.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {item.isPublished ? "Unpublish" : "Publish"}
            </button>
          </>
        )}
        {item.isPublished && (
          <a href={viewHref(item)} target="_blank" rel="noreferrer" className={menuItemClass}>
            <ExternalLink className="h-4 w-4" /> View on website
          </a>
        )}
        {can("delete") && (
          <button type="button" onClick={() => setDeleting(item)} className={`${menuItemClass} !text-rose-600 dark:!text-rose-400`}>
            <Trash2 className="h-4 w-4" /> Delete
          </button>
        )}
      </Dropdown>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
        {can("create") && (
          <button
            onClick={() => setEditing("new")}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 sm:w-auto"
          >
            <Plus className="h-4 w-4" /> Add {noun}
          </button>
        )}
      </div>

      {/* Stats are a nice-to-have: if they fail the list still works */}
      {!stats.isError && (
        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Statistics">
          {statCards(stats.data).map((card) => (
            <StatTile key={card.label} card={card} total={stats.data?.total ?? 0} loading={stats.isPending} />
          ))}
        </section>
      )}

      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
        <div className="relative col-span-2 sm:min-w-[240px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            // Brackets and the like would be read as a regular expression by the API search
            onChange={(e) => setSearch(e.target.value.replace(/[.*+?^${}()|[\]\\]/g, ""))}
            placeholder={searchPlaceholder}
            aria-label={`Search ${title}`}
            className={`${controlClass} w-full pl-10`}
          />
        </div>
        {filters.map((filter) => (
          <select
            key={filter.param}
            value={selected[filter.param] ?? ""}
            onChange={(e) => {
              setSelected((current) => ({ ...current, [filter.param]: e.target.value }));
              setPage(1);
            }}
            aria-label={filter.label}
            className={`${controlClass} min-w-0`}
          >
            <option value="">{filter.all}</option>
            {filter.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className={`${controlClass} min-w-0`}
        >
          <option value="">All statuses</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      {error && !list.data ? (
        <div className={`flex flex-col items-center gap-2 py-12 text-center ${cardClass}`}>
          <TriangleAlert className="h-8 w-8 text-amber-500" />
          <p className="px-4 text-sm text-slate-600 dark:text-slate-300">
            {forbidden ? "You don't have permission to view this content." : error.message}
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
      ) : rows.length === 0 ? (
        <p className={`py-14 text-center text-sm text-slate-500 dark:text-slate-400 ${cardClass}`}>Nothing found.</p>
      ) : (
        <div className={list.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {/* Cards on small screens, the table from lg up */}
          <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {rows.map((item) => (
              <li key={item._id} className={`min-w-0 p-4 shadow-sm ${cardClass}`}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">{renderMain(item)}</div>
                  <div className="-mr-1.5 -mt-1 shrink-0">{renderActions(item)}</div>
                </div>
                <dl className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {columns.map((column) => (
                    <div key={column.header} className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">{column.header}</dt>
                      <dd className="text-right">{column.render(item)}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3"><PublishBadge published={item.isPublished} /></div>
              </li>
            ))}
          </ul>

          <div className={`hidden overflow-x-auto shadow-sm lg:block ${cardClass}`}>
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5 capitalize">{noun}</th>
                  {columns.map((column) => <th key={column.header} className="px-3 py-3.5">{column.header}</th>)}
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((item, idx) => (
                  <tr key={item._id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5">{renderMain(item)}</td>
                    {columns.map((column) => (
                      <td key={column.header} className="px-3 py-3.5 text-slate-600 dark:text-slate-400">{column.render(item)}</td>
                    ))}
                    <td className="px-3 py-3.5"><PublishBadge published={item.isPublished} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end">
                        {renderActions(item, idx >= rows.length - 2 && rows.length > 3)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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

      {editing && renderForm(editing === "new" ? undefined : editing, () => setEditing(null))}

      {deleting && (
        <Modal title={`Delete ${noun}`} onClose={() => !remove.isPending && setDeleting(null)}>
          <p className="break-words text-sm text-slate-600 dark:text-slate-300">
            Delete <strong>{itemName(deleting)}</strong>? It will be removed from the website.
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
