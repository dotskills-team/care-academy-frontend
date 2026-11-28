"use client";

import { useState } from "react";
import { BookOpen, Eye, GraduationCap, Info, Layers, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/admin/ui/Modal";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import { useCreateProgram, useUpdateProgram } from "@/lib/admin/programs";
import { ApiError } from "@/lib/api/types";
import type { AdminProgram, ProgramPayload } from "@/lib/api/adminPrograms";
import type { ProgramKind } from "@/lib/api/programs";

const FORM_ID = "program-form";
const MAX_SUBJECTS = 20;
const ICONS = ["💼", "⚙️", "💻", "🩺", "🎨", "⚖️", "🔬", "🌍", "📚", "🏛️"];

const KINDS: { value: ProgramKind; title: string; text: string; Icon: React.ElementType }[] = [
  { value: "level", title: "Study level", text: "Shown under By Level", Icon: GraduationCap },
  { value: "subject", title: "Subject category", text: "Shown under By Subject", Icon: BookOpen },
];

// One entry per line in the textarea
const toLines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);

interface Props {
  /** undefined = create */
  program?: AdminProgram;
  /** Preselected for a new record */
  defaultKind: ProgramKind;
  onClose: () => void;
}

export default function ProgramFormModal({ program, defaultKind, onClose }: Props) {
  const isNew = !program;
  const [initial] = useState(() => ({
    kind: program?.kind ?? defaultKind,
    name: program?.name ?? "",
    description: program?.description ?? "",
    subjects: program?.subjects.join("\n") ?? "",
    icon: program?.icon ?? "",
    order: String(program?.order ?? ""),
    isPublished: program?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const create = useCreateProgram();
  const update = useUpdateProgram();
  const busy = create.isPending || update.isPending;
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  // Escape or a stray click on the backdrop must not silently throw away the form
  const requestClose = () => {
    if (busy) return;
    const dirty = JSON.stringify(form) !== JSON.stringify(initial);
    if (!dirty || window.confirm("Discard your unsaved changes?")) onClose();
  };

  const isLevel = form.kind === "level";
  const subjects = toLines(form.subjects);
  const valid = form.name.trim().length >= 2;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (isLevel && subjects.length > MAX_SUBJECTS) {
      toast.error(`Use at most ${MAX_SUBJECTS} subjects.`);
      return;
    }

    const payload: ProgramPayload = {
      name: form.name.trim(),
      ...(isLevel ? { description: form.description.trim(), subjects } : { icon: form.icon.trim() }),
      // Left empty, the API puts a new record at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };

    try {
      if (isNew) {
        await create.mutateAsync({ ...payload, kind: form.kind, name: form.name.trim() });
        toast.success(`${form.name.trim()} added`);
      } else {
        await update.mutateAsync({ id: program._id, payload });
        toast.success(`${form.name.trim()} updated`);
      }
      onClose();
    } catch (error) {
      const detail = error instanceof ApiError ? error.errorSources[0] : undefined;
      toast.error(
        detail?.path ? `${detail.path}: ${detail.message}` : error instanceof Error ? error.message : "Could not save.",
      );
    }
  }

  const footer = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
        {valid ? "All required fields are filled in." : "Still needed: name"}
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
          form={FORM_ID}
          disabled={busy || !valid}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {busy ? "Saving…" : isNew ? "Add entry" : "Save changes"}
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      title={isNew ? "Add to study programs" : `Edit ${program.name}`}
      subtitle={isNew ? "Add a study level or a subject category" : "Update how this appears on the website"}
      icon={<Layers className="h-5 w-5" />}
      size="max-w-2xl"
      footer={footer}
      onClose={requestClose}
    >
      <form id={FORM_ID} onSubmit={submit} className="space-y-4">
        <Section icon={Info} title="Details" description="What visitors see on the Study Programs page.">
          {isNew ? (
            <fieldset>
              <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">Type</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {KINDS.map(({ value, title, text, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={form.kind === value}
                    onClick={() => set("kind", value)}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 ${
                      form.kind === value
                        ? "border-indigo-500 bg-indigo-50/60 dark:border-indigo-500/60 dark:bg-indigo-500/10"
                        : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"
                    }`}
                  >
                    <Icon className={`h-5 w-5 shrink-0 ${form.kind === value ? "text-indigo-600 dark:text-indigo-300" : "text-slate-400"}`} />
                    <span>
                      <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">{text}</span>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              {isLevel ? "Study level" : "Subject category"}. The type cannot be changed.
            </p>
          )}

          <Field label="Name" required counter={`${form.name.length}/80`} error={fieldError("name")}>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={80}
              placeholder={isLevel ? "e.g. Postgraduate" : "e.g. Computer Science & IT"}
              className={inputClass}
              autoFocus
            />
          </Field>

          {isLevel ? (
            <>
              <Field label="Short note" counter={`${form.description.length}/200`} error={fieldError("description")}>
                <input value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={200} placeholder="e.g. Master's degrees" className={inputClass} />
              </Field>
              <Field
                label="Subjects"
                counter={`${subjects.length}/${MAX_SUBJECTS}`}
                invalid={subjects.length > MAX_SUBJECTS}
                hint="One per line. Shown as tags on the card."
                error={fieldError("subjects")}
              >
                <textarea rows={5} value={form.subjects} onChange={(e) => set("subjects", e.target.value)} placeholder={"MBA\nData Science"} className={inputClass} />
              </Field>
            </>
          ) : (
            <div>
              <Field label="Icon" hint="An emoji. Pick one below or paste your own." error={fieldError("icon")}>
                <input value={form.icon} onChange={(e) => set("icon", e.target.value)} maxLength={16} className={inputClass} />
              </Field>
              <div className="mt-2 flex flex-wrap gap-2">
                {ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    aria-label={`Use ${icon} as the icon`}
                    aria-pressed={form.icon === icon}
                    onClick={() => set("icon", icon)}
                    className={`grid h-10 w-10 place-items-center rounded-lg border text-xl transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 ${
                      form.icon === icon
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                        : "border-slate-200 hover:border-indigo-300 dark:border-slate-700"
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Section>

        <Section icon={Eye} title="Visibility" description="Control whether and where it appears.">
          <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
          <div className="sm:w-1/2">
            <Field
              label="Display order"
              hint={isNew ? "Lower numbers come first. Empty adds it at the end." : "Lower numbers come first."}
              error={fieldError("order")}
            >
              <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
            </Field>
          </div>
        </Section>
      </form>
    </Modal>
  );
}
