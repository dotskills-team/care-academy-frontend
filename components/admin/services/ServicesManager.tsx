"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight, Ellipsis, ExternalLink, Eye, EyeOff, House, LoaderCircle,
  Pencil, Plus, Search, Trash2, TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import Dropdown, { menuItemClass } from "@/components/admin/layout/Dropdown";
import Modal from "@/components/admin/ui/Modal";
import ServiceFormModal from "./ServiceFormModal";
import ServiceStats from "./ServiceStats";
import { useAdminServices, useDeleteService, useUpdateService } from "@/lib/admin/services";
import { useCurrentUser } from "@/lib/auth/hooks";
import { ApiError } from "@/lib/api/types";
import type { AdminService } from "@/lib/api/adminServices";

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

function ProviderBadge({ deliveredBy }: { deliveredBy: AdminService["deliveredBy"] }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        deliveredBy === "CARE"
          ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
          : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
      }`}
    >
      {deliveredBy === "CARE" ? "CARE-delivered" : "Partner-delivered"}
    </span>
  );
}

function Emoji({ icon }: { icon: string }) {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-xl dark:bg-slate-800" aria-hidden="true">
      {icon || "🎓"}
    </span>
  );
}

function HomeMark({ featured }: { featured: boolean }) {
  return (
    <House
      aria-label={featured ? "On the home page" : "Not on the home page"}
      className={`h-4 w-4 ${featured ? "text-indigo-600 dark:text-indigo-300" : "text-slate-300 dark:text-slate-600"}`}
    />
  );
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function ServicesManager() {
  const { data: me } = useCurrentUser();
  const isSuperAdmin = !!me && me.role.isSystem && me.role.name === "SUPER_ADMIN";
  // Only hides controls; the server enforces the same permissions
  const can = (p: string) => isSuperAdmin || !!me?.role.permissions.includes(p);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [deliveredBy, setDeliveredBy] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<AdminService | "new" | null>(null);
  const [deleting, setDeleting] = useState<AdminService | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const services = useAdminServices({
    page,
    limit: LIMIT,
    searchTerm: debounced,
    deliveredBy: deliveredBy || undefined,
    isPublished: status || undefined,
  });
  const update = useUpdateService();
  const remove = useDeleteService();

  const rows = services.data?.services ?? [];
  const meta = services.data?.meta;
  const error = services.error;
  const forbidden = error instanceof ApiError && error.status === 403;

  // Don't strand the user on a page that a delete or a filter change has emptied
  useEffect(() => {
    if (meta && !services.isPlaceholderData && page > 1 && page > meta.totalPage) {
      setPage(Math.max(1, meta.totalPage));
    }
  }, [meta, page, services.isPlaceholderData]);

  const filterBy = (apply: (value: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    apply(e.target.value);
    setPage(1);
  };

  async function toggle(s: AdminService, key: "isPublished" | "isFeatured") {
    const next = !s[key];
    try {
      await update.mutateAsync({ id: s._id, payload: { [key]: next } });
      const done =
        key === "isPublished"
          ? next ? "published" : "unpublished"
          : next ? "added to the home page" : "removed from the home page";
      toast.success(`${s.title} ${done}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update the service.");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting._id);
      toast.success(`${deleting.title} deleted`);
      setDeleting(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete the service.");
    }
  }

  // Shared by the table rows and the mobile cards
  function renderActions(s: AdminService, up = false) {
    if (!s.isPublished && !can("service:update") && !can("service:delete")) return null;
    return (
      <Dropdown
        label={`Actions for ${s.title}`}
        width="w-56"
        up={up}
        buttonClassName="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        button={<Ellipsis className="h-5 w-5" />}
      >
        {can("service:update") && (
          <>
            <button type="button" onClick={() => setEditing(s)} className={menuItemClass}>
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button type="button" onClick={() => toggle(s, "isPublished")} className={menuItemClass}>
              {s.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {s.isPublished ? "Unpublish" : "Publish"}
            </button>
            <button type="button" onClick={() => toggle(s, "isFeatured")} className={menuItemClass}>
              <House className="h-4 w-4" /> {s.isFeatured ? "Remove from home page" : "Show on home page"}
            </button>
          </>
        )}
        {s.isPublished && (
          <a href="/services" target="_blank" rel="noreferrer" className={menuItemClass}>
            <ExternalLink className="h-4 w-4" /> View on website
          </a>
        )}
        {can("service:delete") && (
          <button type="button" onClick={() => setDeleting(s)} className={`${menuItemClass} !text-rose-600 dark:!text-rose-400`}>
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Services</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage the services shown on the Services page and the home page.
          </p>
        </div>
        {can("service:create") && (
          <button
            onClick={() => setEditing("new")}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 sm:w-auto"
          >
            <Plus className="h-4 w-4" /> Add service
          </button>
        )}
      </div>

      <ServiceStats />

      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
        <div className="relative col-span-2 sm:min-w-[240px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            // Brackets and the like would be read as a regular expression by the API search
            onChange={(e) => setSearch(e.target.value.replace(/[.*+?^${}()|[\]\\]/g, ""))}
            placeholder="Search by title or description…"
            aria-label="Search services"
            className={`${controlClass} w-full pl-10`}
          />
        </div>
        <select value={deliveredBy} onChange={filterBy(setDeliveredBy)} aria-label="Filter by provider" className={`${controlClass} min-w-0`}>
          <option value="">All providers</option>
          <option value="CARE">CARE-delivered</option>
          <option value="Partner">Partner-delivered</option>
        </select>
        <select value={status} onChange={filterBy(setStatus)} aria-label="Filter by status" className={`${controlClass} min-w-0`}>
          <option value="">All statuses</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      {error && !services.data ? (
        <div className={`flex flex-col items-center gap-2 py-12 text-center ${cardClass}`}>
          <TriangleAlert className="h-8 w-8 text-amber-500" />
          <p className="px-4 text-sm text-slate-600 dark:text-slate-300">
            {forbidden ? "You don't have permission to view services." : error.message}
          </p>
          {!forbidden && (
            <button
              onClick={() => services.refetch()}
              className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try again
            </button>
          )}
        </div>
      ) : services.isPending ? (
        <div className={`grid place-items-center py-20 ${cardClass}`} role="status" aria-label="Loading services">
          <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
        </div>
      ) : rows.length === 0 ? (
        <p className={`py-14 text-center text-sm text-slate-500 dark:text-slate-400 ${cardClass}`}>No services found.</p>
      ) : (
        <div className={services.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {/* Cards on small screens, the table from lg up */}
          <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {rows.map((s) => (
              <li key={s._id} className={`min-w-0 p-4 shadow-sm ${cardClass}`}>
                <div className="flex items-start gap-3">
                  <Emoji icon={s.icon} />
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-slate-900 dark:text-slate-100">{s.title}</p>
                    <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{s.description}</p>
                  </div>
                  <div className="-mr-1.5 -mt-1 shrink-0">{renderActions(s)}</div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <ProviderBadge deliveredBy={s.deliveredBy} />
                  <PublishBadge published={s.isPublished} />
                  {s.isFeatured && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                      <HomeMark featured /> Home page
                    </span>
                  )}
                </div>
                <p className="mt-3 flex flex-wrap justify-between gap-x-3 border-t border-slate-100 pt-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span>Order {s.order}</span>
                  <span>Updated {formatDate(s.updatedAt)}</span>
                </p>
              </li>
            ))}
          </ul>

          <div className={`hidden overflow-x-auto shadow-sm lg:block ${cardClass}`}>
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-3 py-3.5">Delivered by</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-3 py-3.5">Home</th>
                  <th className="px-3 py-3.5">Order</th>
                  <th className="px-3 py-3.5">Updated</th>
                  <th className="px-5 py-3.5 text-right"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((s, idx) => (
                  <tr key={s._id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-3">
                        <Emoji icon={s.icon} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-slate-900 dark:text-slate-100">{s.title}</span>
                          <span className="block max-w-xs truncate text-xs text-slate-500 dark:text-slate-400" title={s.description}>
                            {s.description}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3.5"><ProviderBadge deliveredBy={s.deliveredBy} /></td>
                    <td className="px-3 py-3.5"><PublishBadge published={s.isPublished} /></td>
                    <td className="px-3 py-3.5"><HomeMark featured={s.isFeatured} /></td>
                    <td className="px-3 py-3.5 text-slate-600 dark:text-slate-400">{s.order}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-600 dark:text-slate-400">{formatDate(s.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end">
                        {renderActions(s, idx >= rows.length - 2 && rows.length > 3)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.totalPage > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span>Page {meta.page} of {meta.totalPage} ({meta.total} services)</span>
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
        <ServiceFormModal service={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
      )}

      {deleting && (
        <Modal title="Delete service" onClose={() => !remove.isPending && setDeleting(null)}>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete <strong>{deleting.title}</strong>? It will be removed from the website.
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
