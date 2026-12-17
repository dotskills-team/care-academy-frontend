"use client";

import { useState } from "react";
import { CircleCheck, Download, Eye, FileText, FileUp, Images, Info } from "lucide-react";
import MediaPickerModal from "@/components/admin/media/MediaPickerModal";
import { useCanBrowseMedia } from "@/lib/admin/media";
import type { MediaItem } from "@/lib/api/adminMedia";
import { toast } from "sonner";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell, formatDate } from "./parts";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import { useResourceMutations } from "@/lib/admin/resources";
import { downloadsApi, type AdminDownload } from "@/lib/api/adminResources";
import { assetUrl } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";
import { formatFileSize } from "@/lib/formatDay";

// Same limits as the API (download.constants.ts and media.constants.ts)
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const FILE_NAME = /\.(pdf|docx?|xlsx?|pptx?)$/i;

function DownloadForm({ download, onClose }: { download?: AdminDownload; onClose: () => void }) {
  const [initial] = useState(() => ({
    title: download?.title ?? "",
    description: download?.description ?? "",
    order: String(download?.order ?? ""),
    isPublished: download?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  // A picked file, or a library choice, is only sent when the form is saved. At most one
  // of the two is set.
  const [file, setFile] = useState<File | null>(null);
  const [libraryItem, setLibraryItem] = useState<MediaItem | null>(null);
  const [browsing, setBrowsing] = useState(false);
  const canBrowse = useCanBrowseMedia();

  const { create, update } = useResourceMutations(downloadsApi);
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = ""; // allows picking the same file again
    if (!picked) return;
    if (!FILE_NAME.test(picked.name)) toast.error("Choose a PDF, Word, Excel or PowerPoint file.");
    else if (picked.size > MAX_FILE_BYTES) toast.error("The file must be 10 MB or smaller.");
    else {
      setFile(picked);
      setLibraryItem(null);
    }
  }

  function save() {
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
      ...(libraryItem ? { libraryUrl: libraryItem.url } : {}),
    };
    return download
      ? update.mutateAsync({ id: download._id, payload, file: file ?? undefined })
      : create.mutateAsync({ payload, file: file ?? undefined });
  }

  return (
    <FormShell
      formId="download-form"
      title={download ? "Edit download" : "Add download"}
      subtitle="A file visitors can download from the Resources page"
      icon={<Download className="h-5 w-5" />}
      busy={create.isPending || update.isPending}
      dirty={!!file || !!libraryItem || JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[form.title.trim().length < 2 && "title", !file && !libraryItem && !download && "file"].filter(
        (m): m is string => !!m,
      )}
      submitLabel={download ? "Save changes" : "Add download"}
      successMessage={download ? "Download updated" : "Download added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={FileUp} title="File" description="PDF, Word, Excel or PowerPoint, up to 10 MB.">
        <div>
          <label className="relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition focus-within:ring-4 focus-within:ring-brand-500/30 hover:border-brand-400 dark:border-slate-700 dark:bg-slate-800/40">
            <FileUp className="h-6 w-6 text-brand-600 dark:text-brand-300" />
            <span className="break-all text-sm font-semibold text-slate-700 dark:text-slate-200">
              {file
                ? `${file.name} · uploads when you save`
                : libraryItem
                  ? `${libraryItem.originalName} · from the media library`
                  : download ? "Upload a new file to replace the current one" : "Upload a file"}
            </span>
            {(file || libraryItem) && (
              <span className="text-xs text-slate-500 dark:text-slate-400">{formatFileSize((file ?? libraryItem)!.size)}</span>
            )}
            <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx" onChange={pickFile} className="sr-only" />
          </label>
          {canBrowse && (
            <button
              type="button"
              onClick={() => setBrowsing(true)}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/5"
            >
              <Images className="h-4 w-4" /> Choose from media library
            </button>
          )}
          {browsing && (
            <MediaPickerModal
              type="document"
              onClose={() => setBrowsing(false)}
              onSelect={(item) => {
                setLibraryItem(item);
                setFile(null);
                setBrowsing(false);
              }}
            />
          )}
          {download && (
            <a href={assetUrl(download.fileUrl)} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
              Open the current file ({download.fileType}, {formatFileSize(download.fileSize)})
            </a>
          )}
        </div>
      </Section>
      <Section icon={Info} title="Details" description="What visitors read about the file.">
        <Field label="Title" required counter={`${form.title.length}/120`} error={fieldError("title")}>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={120} placeholder="e.g. Application Document Checklist" className={inputClass} />
        </Field>
        <Field label="Description" counter={`${form.description.length}/200`} error={fieldError("description")}>
          <input value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={200} placeholder="One short sentence" className={inputClass} />
        </Field>
      </Section>
      <Section icon={Eye} title="Visibility" description="Control where this file appears.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
        <Field label="Display order" hint="Lower numbers come first. A new file left empty goes to the end." error={fieldError("order")}>
          <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
        </Field>
      </Section>
    </FormShell>
  );
}

export default function DownloadsManager() {
  return (
    <ContentManager
      client={downloadsApi}
      resource="download"
      title="Downloads"
      description="Checklists, templates and other files on the Resources page."
      noun="download"
      sort="order title"
      searchPlaceholder="Search by title or description…"
      statCards={(s) => [
        { label: "Total Files", hint: "All entries", value: s?.total ?? 0, icon: Download, tone: "indigo" },
        { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
        { label: "PDF Files", hint: "Open in the browser", value: s?.pdf ?? 0, icon: FileText, tone: "amber" },
      ]}
      itemName={(d) => d.title}
      renderMain={(d) => (
        <MainCell lead={<LeadIcon><FileText className="h-5 w-5" /></LeadIcon>} title={d.title} subtitle={d.description} />
      )}
      columns={[
        { header: "File", render: (d) => `${d.fileType} · ${formatFileSize(d.fileSize)}` },
        { header: "Order", render: (d) => d.order },
        { header: "Updated", render: (d) => formatDate(d.updatedAt) },
      ]}
      viewHref={() => "/resources#downloads"}
      renderForm={(d, onClose) => <DownloadForm download={d} onClose={onClose} />}
    />
  );
}
