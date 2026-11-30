"use client";

import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/admin/ui/Modal";
import { ApiError } from "@/lib/api/types";

/** The server's field message if it sent one, otherwise the error's own message */
export function errorText(error: unknown) {
  const detail = error instanceof ApiError ? error.errorSources[0] : undefined;
  if (detail?.path) return `${detail.path}: ${detail.message}`;
  return error instanceof Error ? error.message : "Could not save.";
}

// The modal, footer and save flow shared by the resource forms.
export default function FormShell({
  formId,
  title,
  subtitle,
  icon,
  size = "max-w-2xl",
  busy,
  dirty,
  missing,
  submitLabel,
  successMessage,
  onSave,
  onClose,
  children,
}: {
  formId: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  size?: string;
  busy: boolean;
  /** Closing asks for confirmation when true */
  dirty: boolean;
  /** Names of required fields that are not filled in yet */
  missing: string[];
  submitLabel: string;
  successMessage: string;
  onSave: () => Promise<unknown>;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const valid = missing.length === 0;

  // Escape or a stray click on the backdrop must not silently throw away the form
  const requestClose = () => {
    if (busy) return;
    if (!dirty || window.confirm("Discard your unsaved changes?")) onClose();
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    try {
      await onSave();
      toast.success(successMessage);
      onClose();
    } catch (error) {
      toast.error(errorText(error));
    }
  }

  const footer = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
        {valid ? "All required fields are filled in." : `Still needed: ${missing.join(", ")}`}
      </p>
      <div className="flex justify-end gap-2 [&>button]:flex-1 [&>button]:justify-center sm:[&>button]:flex-none">
        <button
          type="button"
          onClick={requestClose}
          disabled={busy}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          form={formId}
          disabled={busy || !valid}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:from-brand-500 hover:to-brand-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {busy ? "Saving…" : submitLabel}
        </button>
      </div>
    </div>
  );

  return (
    <Modal title={title} subtitle={subtitle} icon={icon} size={size} footer={footer} onClose={requestClose}>
      <form id={formId} onSubmit={submit} className="space-y-4">
        {children}
      </form>
    </Modal>
  );
}
