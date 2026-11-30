"use client";

import { useRef, useState } from "react";
import { Download, FileSpreadsheet, FileUp, LoaderCircle, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/admin/ui/Modal";

// The check-then-import dialog shared by the CSV importers.

// The API limits the text to 45,000 characters. The size is in bytes, so it is the stricter one.
const MAX_FILE_BYTES = 40 * 1024;

type Action = "create" | "update" | "error";

export interface CsvImportRow {
  /** Line in the CSV file */
  line: number;
  name: string;
  action: Action;
  errors: string[];
}

export interface CsvImportResult<R extends CsvImportRow = CsvImportRow> {
  /** false after a preview, and when any row has an error */
  imported: boolean;
  summary: Record<Action, number>;
  rows: R[];
}

function downloadTemplate(lines: string[], filename: string) {
  // The byte order mark makes Excel read the file as UTF-8, which keeps non-English text
  const url = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const actionStyle: Record<Action, { label: string; className: string }> = {
  create: { label: "New", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" },
  update: { label: "Update", className: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300" },
  error: { label: "Error", className: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300" },
};

export default function CsvImportModal<R extends CsvImportRow>({
  subtitle,
  maxRows,
  notes,
  template,
  templateName,
  rowDetail,
  busy,
  onRun,
  onClose,
}: {
  subtitle: string;
  maxRows: number;
  /** <li> items that explain the columns */
  notes: React.ReactNode;
  /** The lines of the example file */
  template: string[];
  templateName: string;
  /** Shown after the line number */
  rowDetail: (row: R) => string;
  busy: boolean;
  /** With dryRun the file is only checked */
  onRun: (csv: string, dryRun: boolean) => Promise<CsvImportResult<R>>;
  onClose: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; csv: string } | null>(null);
  const [result, setResult] = useState<CsvImportResult<R> | null>(null);
  const [error, setError] = useState("");

  const requestClose = () => {
    if (!busy) onClose();
  };

  async function run(csv: string, dryRun: boolean) {
    setError("");
    try {
      const data = await onRun(csv, dryRun);
      if (data.imported) {
        const { create, update } = data.summary;
        toast.success(`Imported: ${create} added, ${update} updated`);
        onClose();
      } else {
        setResult(data);
      }
    } catch (e) {
      // The preview may be out of date now, so the file has to be checked again
      setResult(null);
      setError(e instanceof Error ? e.message : "Could not import the file.");
    }
  }

  async function pick(picked: File) {
    setResult(null);
    setFile(null);
    if (!/\.csv$/i.test(picked.name)) return setError("Choose a .csv file.");
    if (picked.size > MAX_FILE_BYTES) return setError("The file must be 40 KB or smaller.");

    let csv: string;
    try {
      csv = await picked.text();
    } catch {
      return setError("Could not read the file.");
    }
    if (!csv.trim()) return setError("The file is empty.");
    setFile({ name: picked.name, csv });
    await run(csv, true);
  }

  const summary = result?.summary;
  const changes = summary ? summary.create + summary.update : 0;
  const ready = !!result && summary?.error === 0 && changes > 0;
  // Problems first, so they are not lost in a long file
  const rows = result
    ? [...result.rows].sort((a, b) => Number(b.action === "error") - Number(a.action === "error"))
    : [];

  const footer = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
        {ready ? "Nothing is saved until you press Import." : "Choose a file to check it first."}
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
          type="button"
          onClick={() => file && run(file.csv, false)}
          disabled={busy || !ready}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:from-brand-500 hover:to-brand-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {ready ? `Import ${changes} ${changes === 1 ? "row" : "rows"}` : "Import"}
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      title="Import from CSV"
      subtitle={subtitle}
      icon={<FileSpreadsheet className="h-5 w-5" />}
      size="max-w-2xl"
      footer={footer}
      onClose={requestClose}
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <ul className="list-disc space-y-1.5 pl-5">
            {notes}
            <li>Empty cells keep the saved value. published is yes or no; new rows are drafts if it is empty.</li>
            <li>Up to {maxRows} rows and 40 KB. In Excel, save as <strong>CSV UTF-8</strong>.</li>
          </ul>
          <button
            type="button"
            onClick={() => downloadTemplate(template, templateName)}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            <Download className="h-4 w-4" /> Download template
          </button>
        </div>

        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            e.target.value = ""; // allows picking the same file again after fixing it
            if (picked) pick(picked);
          }}
        />
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-brand-400 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-brand-500/60"
        >
          {busy ? (
            <LoaderCircle className="h-6 w-6 animate-spin text-brand-600 dark:text-brand-300" />
          ) : (
            <FileUp className="h-6 w-6 text-brand-600 dark:text-brand-300" />
          )}
          <span className="max-w-full truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
            {file ? file.name : "Choose a CSV file"}
          </span>
          {file && <span className="text-xs text-slate-500 dark:text-slate-400">Choose again to replace it</span>}
        </button>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> <span className="min-w-0 break-words">{error}</span>
          </p>
        )}

        {summary && (
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 px-4 py-3 text-sm dark:border-slate-800">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {summary.create} new · {summary.update} to update · {summary.error} with errors
              </p>
              {summary.error > 0 && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  Fix the errors in the file and choose it again. Nothing is imported while any row has an error.
                </p>
              )}
            </div>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((row) => (
                <li key={row.line} className="flex items-start gap-3 px-4 py-2.5 text-sm">
                  <span className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${actionStyle[row.action].className}`}>
                    {actionStyle[row.action].label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-slate-800 dark:text-slate-200">{row.name || "(no name)"}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Line {row.line}
                      {rowDetail(row) && ` · ${rowDetail(row)}`}
                    </p>
                    {row.errors.map((message) => (
                      <p key={message} className="break-words text-xs text-rose-600 dark:text-rose-400">{message}</p>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
}
