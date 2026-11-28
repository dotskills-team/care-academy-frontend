"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight, Download, Eye, LoaderCircle, Search, TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/admin/dashboard/StatusBadge";
import InquiryDetailModal from "./InquiryDetailModal";
import InquiryStats from "./InquiryStats";
import { useAdminInquiries, useInquiryAssignees } from "@/lib/admin/inquiries";
import { destinationOf, formatDate, initialsOf, interestOf } from "@/lib/admin/inquiryFormat";
import { useCurrentUser } from "@/lib/auth/hooks";
import { adminInquiriesApi, INQUIRY_STATUSES, type InquiryFilters } from "@/lib/api/adminInquiries";
import { ApiError } from "@/lib/api/types";

const LIMIT = 10;
const controlClass =
  "min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:[color-scheme:dark]";
const cardClass = "rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
const pagerClass =
  "rounded-lg border border-slate-200 bg-white p-2.5 sm:p-2 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800";
const viewClass =
  "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800";

function Initials({ name }: { name: string }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300" aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
}

function saveFile(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** `initialId` opens that inquiry at once (links from the dashboard use ?id=). */
export default function InquiriesManager({ initialId }: { initialId?: string }) {
  const { data: me } = useCurrentUser();
  const isSuperAdmin = !!me && me.role.isSystem && me.role.name === "SUPER_ADMIN";
  // Only hides controls; the server enforces the same permissions
  const can = (p: string) => isSuperAdmin || !!me?.role.permissions.includes(p);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatus] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [openId, setOpenId] = useState<string | null>(initialId ?? null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const filters: InquiryFilters = {
    searchTerm: debounced || undefined,
    status: status || undefined,
    assignedTo: assignedTo || undefined,
    from: from || undefined,
    to: to || undefined,
  };
  const inquiries = useAdminInquiries({ ...filters, page, limit: LIMIT });
  const assignees = useInquiryAssignees(can("inquiry:assign"));

  const rows = inquiries.data?.inquiries ?? [];
  const meta = inquiries.data?.meta;
  const error = inquiries.error;
  const forbidden = error instanceof ApiError && error.status === 403;
  const filtered = !!(search || status || assignedTo || from || to);

  // Don't strand the user on a page that a delete or a filter change has emptied
  useEffect(() => {
    if (meta && !inquiries.isPlaceholderData && page > 1 && page > meta.totalPage) {
      setPage(Math.max(1, meta.totalPage));
    }
  }, [meta, page, inquiries.isPlaceholderData]);

  const filterBy = (apply: (value: string) => void) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    apply(e.target.value);
    setPage(1);
  };

  function clearFilters() {
    setSearch("");
    setDebounced("");
    setStatus("");
    setAssignedTo("");
    setFrom("");
    setTo("");
    setPage(1);
  }

  async function exportCsv() {
    setExporting(true);
    try {
      // `search`, not `debounced`: the file matches what is in the box right now
      const file = await adminInquiriesApi.export({ ...filters, searchTerm: search || undefined });
      if (file.count === 0) {
        toast.info("No inquiries match these filters.");
      } else {
        saveFile(file.filename, file.csv);
        toast.success(`Exported ${file.count} ${file.count === 1 ? "inquiry" : "inquiries"}`);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not export the inquiries.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Inquiries</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Follow up with the students who contacted you through the website.
          </p>
        </div>
        {can("inquiry:export") && (
          <button
            onClick={exportCsv}
            disabled={exporting}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-70 sm:w-auto"
          >
            {exporting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export CSV
          </button>
        )}
      </div>

      <InquiryStats />

      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
        <div className="relative col-span-2 sm:min-w-[240px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            maxLength={100}
            placeholder="Search name, phone, email, subject or country…"
            aria-label="Search inquiries"
            className={`${controlClass} w-full pl-10`}
          />
        </div>
        <select value={status} onChange={filterBy(setStatus)} aria-label="Filter by status" className={controlClass}>
          <option value="">All statuses</option>
          {INQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={assignedTo} onChange={filterBy(setAssignedTo)} aria-label="Filter by counsellor" className={controlClass}>
          <option value="">All counsellors</option>
          <option value="me">Assigned to me</option>
          <option value="none">Not assigned</option>
          {assignees.data?.filter((a) => a._id !== me?._id).map((a) => (
            <option key={a._id} value={a._id}>{a.name}</option>
          ))}
        </select>
        <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          From
          <input type="date" value={from} max={to || undefined} onChange={filterBy(setFrom)} className={controlClass} />
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          To
          <input type="date" value={to} min={from || undefined} onChange={filterBy(setTo)} className={controlClass} />
        </label>
        {filtered && (
          <button
            type="button"
            onClick={clearFilters}
            className="col-span-2 py-2.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && !inquiries.data ? (
        <div className={`flex flex-col items-center gap-2 py-12 text-center ${cardClass}`}>
          <TriangleAlert className="h-8 w-8 text-amber-500" />
          <p className="px-4 text-sm text-slate-600 dark:text-slate-300">
            {forbidden ? "You don't have permission to view inquiries." : error.message}
          </p>
          {!forbidden && (
            <button
              onClick={() => inquiries.refetch()}
              className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try again
            </button>
          )}
        </div>
      ) : inquiries.isPending ? (
        <div className={`grid place-items-center py-20 ${cardClass}`} role="status" aria-label="Loading inquiries">
          <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
        </div>
      ) : rows.length === 0 ? (
        <p className={`py-14 text-center text-sm text-slate-500 dark:text-slate-400 ${cardClass}`}>
          {filtered ? "No inquiries match these filters." : "No inquiries yet."}
        </p>
      ) : (
        <div className={inquiries.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {/* Cards on small screens, the table from lg up */}
          <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {rows.map((i) => (
              <li key={i._id} className={`min-w-0 p-4 shadow-sm ${cardClass}`}>
                <div className="flex items-start gap-3">
                  <Initials name={i.name} />
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-slate-900 dark:text-slate-100">{i.name}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{i.phone}</p>
                  </div>
                  <StatusBadge status={i.status} />
                </div>
                <p className="mt-3 truncate text-sm text-slate-700 dark:text-slate-300">{destinationOf(i)}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{interestOf(i)}</p>
                <p className="mt-2 truncate text-xs text-slate-500 dark:text-slate-400">
                  Counsellor: {i.assignedTo?.name ?? "Not assigned"}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(i.createdAt)}</span>
                  <button type="button" onClick={() => setOpenId(i._id)} className={viewClass}>
                    <Eye className="h-3.5 w-3.5" /> View
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className={`hidden overflow-x-auto shadow-sm lg:block ${cardClass}`}>
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-3 py-3.5">Interest</th>
                  <th className="px-3 py-3.5">Counsellor</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-3 py-3.5">Received</th>
                  <th className="px-5 py-3.5 text-right"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((i) => (
                  <tr key={i._id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-3">
                        <Initials name={i.name} />
                        <span className="min-w-0">
                          <span className="block font-semibold text-slate-900 dark:text-slate-100">{i.name}</span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">{i.phone}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="block max-w-[240px] truncate text-slate-700 dark:text-slate-300" title={destinationOf(i)}>
                        {destinationOf(i)}
                      </span>
                      <span className="block max-w-[240px] truncate text-xs text-slate-500 dark:text-slate-400" title={interestOf(i)}>
                        {interestOf(i)}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600 dark:text-slate-400">{i.assignedTo?.name ?? "—"}</td>
                    <td className="px-3 py-3.5"><StatusBadge status={i.status} /></td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-600 dark:text-slate-400">{formatDate(i.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button type="button" onClick={() => setOpenId(i._id)} aria-label={`View ${i.name}`} className={viewClass}>
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.totalPage > 1 && (
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
              <span>Page {meta.page} of {meta.totalPage} ({meta.total} inquiries)</span>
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

      {openId && <InquiryDetailModal key={openId} id={openId} can={can} onClose={() => setOpenId(null)} />}
    </div>
  );
}
