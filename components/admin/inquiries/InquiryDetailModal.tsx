"use client";

import { useState } from "react";
import { LoaderCircle, Mail, MessageCircle, Phone, Trash2, TriangleAlert, User } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/admin/ui/Modal";
import StatusBadge from "@/components/admin/dashboard/StatusBadge";
import { inputClass } from "@/components/admin/ui/FormControls";
import {
  useAddInquiryNote, useAssignInquiry, useDeleteInquiry, useInquiry, useInquiryAssignees, useSetInquiryStatus,
} from "@/lib/admin/inquiries";
import { destinationOf, formatDateTime, whatsappUrl } from "@/lib/admin/inquiryFormat";
import { INQUIRY_STATUSES, type InquiryDetail, type InquiryStatus } from "@/lib/api/adminInquiries";
import { ApiError } from "@/lib/api/types";

const boxClass =
  "rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900";
const headingClass = "mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100";
const linkClass =
  "inline-flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800";

const fail = (error: unknown, fallback: string) =>
  toast.error(error instanceof Error ? error.message : fallback);

interface Props {
  id: string;
  can: (permission: string) => boolean;
  onClose: () => void;
}

export default function InquiryDetailModal({ id, can, onClose }: Props) {
  const inquiry = useInquiry(id);
  const setStatus = useSetInquiryStatus();
  const assign = useAssignInquiry();
  const addNote = useAddInquiryNote();
  const remove = useDeleteInquiry();
  const assignees = useInquiryAssignees(can("inquiry:assign"));
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);

  const data = inquiry.data;

  const requestClose = () => {
    if (remove.isPending || addNote.isPending) return;
    if (!note.trim() || window.confirm("Discard the note you have not saved?")) onClose();
  };

  async function changeStatus(status: InquiryStatus) {
    try {
      await setStatus.mutateAsync({ id, status });
      toast.success(`Marked as ${status}`);
    } catch (e) {
      fail(e, "Could not change the status.");
    }
  }

  async function changeAssignee(assignedTo: string | null) {
    try {
      await assign.mutateAsync({ id, assignedTo });
      toast.success(assignedTo ? "Counsellor assigned" : "Counsellor removed");
    } catch (e) {
      fail(e, "Could not assign the inquiry.");
    }
  }

  async function saveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      await addNote.mutateAsync({ id, text: note.trim() });
      setNote("");
    } catch (e) {
      fail(e, "Could not save the note.");
    }
  }

  async function confirmDelete() {
    try {
      await remove.mutateAsync(id);
      toast.success("Inquiry deleted");
      onClose();
    } catch (e) {
      fail(e, "Could not delete the inquiry.");
    }
  }

  const footer = confirming ? (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-600 dark:text-slate-300">Delete this inquiry from the list?</p>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => setConfirming(false)} disabled={remove.isPending} className={linkClass}>
          Keep it
        </button>
        <button
          type="button"
          onClick={confirmDelete}
          disabled={remove.isPending}
          className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-70"
        >
          {remove.isPending ? "Deleting…" : "Delete"}
        </button>
      </div>
    </div>
  ) : (
    <div className="flex items-center justify-between gap-3">
      {data && can("inquiry:delete") ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:underline dark:text-rose-400"
        >
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      ) : (
        <span />
      )}
      <button type="button" onClick={requestClose} className={linkClass}>Close</button>
    </div>
  );

  return (
    <Modal
      title={data?.name ?? "Inquiry"}
      subtitle={data ? `Received ${formatDateTime(data.createdAt)}` : undefined}
      icon={<User className="h-5 w-5" />}
      size="max-w-2xl"
      footer={footer}
      onClose={requestClose}
    >
      {!data ? (
        inquiry.isError ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <TriangleAlert className="h-8 w-8 text-amber-500" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {inquiry.error instanceof ApiError && inquiry.error.status === 404
                ? "This inquiry no longer exists."
                : inquiry.error.message}
            </p>
          </div>
        ) : (
          <div className="grid place-items-center py-16" role="status" aria-label="Loading inquiry">
            <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
          </div>
        )
      ) : (
        <div className="space-y-4">
          <section className={boxClass}>
            <h3 className={headingClass}>Contact</h3>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${data.phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                <Phone className="h-4 w-4 shrink-0" /> {data.phone}
              </a>
              <a href={whatsappUrl(data.phone)} target="_blank" rel="noreferrer" className={linkClass}>
                <MessageCircle className="h-4 w-4 shrink-0" /> WhatsApp
              </a>
              {data.email && (
                <a href={`mailto:${data.email}`} className={linkClass}>
                  <Mail className="h-4 w-4 shrink-0" /> <span className="truncate">{data.email}</span>
                </a>
              )}
            </div>
          </section>

          <section className={`${boxClass} grid gap-4 sm:grid-cols-2`}>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Status
              {can("inquiry:update") ? (
                <select
                  value={data.status}
                  onChange={(e) => changeStatus(e.target.value as InquiryStatus)}
                  disabled={setStatus.isPending}
                  className={inputClass}
                >
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              ) : (
                <span className="mt-2 block"><StatusBadge status={data.status} /></span>
              )}
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Counsellor
              {can("inquiry:assign") ? (
                <>
                  <select
                    value={data.assignedTo?._id ?? ""}
                    onChange={(e) => changeAssignee(e.target.value || null)}
                    disabled={assign.isPending || assignees.isPending}
                    className={inputClass}
                  >
                    <option value="">Not assigned</option>
                    {/* Someone who can no longer take inquiries still shows as the current one */}
                    {data.assignedTo && !assignees.data?.some((a) => a._id === data.assignedTo?._id) && (
                      <option value={data.assignedTo._id}>{data.assignedTo.name}</option>
                    )}
                    {assignees.data?.map((a) => (
                      <option key={a._id} value={a._id}>{a.name}</option>
                    ))}
                  </select>
                  {assignees.isError && (
                    <span className="mt-1.5 block text-xs text-rose-600 dark:text-rose-400">
                      Could not load the counsellors.
                    </span>
                  )}
                </>
              ) : (
                <span className="mt-2 block font-normal text-slate-600 dark:text-slate-300">
                  {data.assignedTo?.name ?? "Not assigned"}
                </span>
              )}
            </label>
          </section>

          <Details data={data} />

          <section className={boxClass}>
            <h3 className={headingClass}>Notes</h3>
            {data.notes.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No notes yet.</p>
            ) : (
              <ul className="space-y-3">
                {data.notes.map((n) => (
                  <li key={n._id} className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60">
                    <p className="whitespace-pre-wrap break-words text-sm text-slate-800 dark:text-slate-200">{n.text}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {n.author?.name ?? "Unknown user"} · {formatDateTime(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {can("inquiry:update") && (
              <form onSubmit={saveNote} className="mt-3">
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={2000}
                  aria-label="New note"
                  placeholder="Add a note about the call or the next step…"
                  className={inputClass}
                />
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">Notes cannot be edited or removed.</p>
                <div className="mt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={!note.trim() || addNote.isPending}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {addNote.isPending ? "Saving…" : "Add note"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}

function Details({ data }: { data: InquiryDetail }) {
  const rows: [string, string][] = [
    ["Preferred countries", destinationOf(data)],
    ["Level of study", data.level],
    ["Subject of interest", data.subject],
    ["Last education", data.education],
    ["English test", data.english],
    ["Intake", data.intake],
    ["Sent from page", data.source],
  ];

  return (
    <section className={boxClass}>
      <h3 className={headingClass}>What they told us</h3>
      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
            <dd className="break-words text-sm text-slate-800 dark:text-slate-200">{value || "—"}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
        <p className="text-xs text-slate-500 dark:text-slate-400">Message</p>
        <p className="whitespace-pre-wrap break-words text-sm text-slate-800 dark:text-slate-200">
          {data.message || "—"}
        </p>
      </div>
    </section>
  );
}
