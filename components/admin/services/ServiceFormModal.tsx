"use client";

import { useState } from "react";
import { BriefcaseBusiness, Eye, Handshake, House, Info, LoaderCircle, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Icon from "@/components/Icon";
import Modal from "@/components/admin/ui/Modal";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import { useCreateService, useUpdateService } from "@/lib/admin/services";
import { ApiError } from "@/lib/api/types";
import type { AdminService, ServicePayload, ServiceProvider } from "@/lib/api/adminServices";

const FORM_ID = "service-form";

const EMOJIS = ["🎓", "📝", "📄", "💰", "🛂", "✈️", "🧭", "🏠", "🗣️", "🤝"];
// lucide-react names, for the line icons on the home page
const HOME_ICONS = [
  "GraduationCap", "FileSignature", "FileCheck2", "Award", "PlaneTakeoff", "MapPinned",
  "Compass", "ClipboardCheck", "BadgeCheck", "School", "MessagesSquare", "Wallet",
];

const PROVIDERS: { value: ServiceProvider; title: string; text: string; ProviderIcon: React.ElementType }[] = [
  { value: "CARE", title: "CARE-delivered", text: "Our own team provides it", ProviderIcon: ShieldCheck },
  { value: "Partner", title: "Partner-delivered", text: "A partner provides it", ProviderIcon: Handshake },
];

const pickClass = (selected: boolean) =>
  `grid h-10 w-10 place-items-center rounded-lg border transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 ${
    selected
      ? "border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"
      : "border-slate-200 text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:text-slate-300"
  }`;

interface Props {
  /** undefined = create */
  service?: AdminService;
  onClose: () => void;
}

export default function ServiceFormModal({ service, onClose }: Props) {
  const isNew = !service;
  const [initial] = useState(() => ({
    title: service?.title ?? "",
    description: service?.description ?? "",
    deliveredBy: (service?.deliveredBy ?? "CARE") as ServiceProvider,
    icon: service?.icon ?? "",
    homeIcon: service?.homeIcon ?? "",
    order: String(service?.order ?? ""),
    isFeatured: service?.isFeatured ?? false,
    isPublished: service?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const create = useCreateService();
  const update = useUpdateService();
  const busy = create.isPending || update.isPending;
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  // Escape or a stray click on the backdrop must not silently throw away the form
  const requestClose = () => {
    if (busy) return;
    const dirty = JSON.stringify(form) !== JSON.stringify(initial);
    if (!dirty || window.confirm("Discard your unsaved changes?")) onClose();
  };

  const missing = [
    form.title.trim().length < 2 && "title",
    form.description.trim().length < 10 && "description (10+ characters)",
  ].filter(Boolean);
  const valid = missing.length === 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const required = {
      title: form.title.trim(),
      description: form.description.trim(),
      deliveredBy: form.deliveredBy,
    };
    const payload: ServicePayload = {
      ...required,
      icon: form.icon.trim(),
      homeIcon: form.homeIcon,
      // Left empty, the API puts a new service at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
    };

    try {
      if (isNew) {
        await create.mutateAsync({ ...payload, ...required });
        toast.success(`${required.title} added`);
      } else {
        await update.mutateAsync({ id: service._id, payload });
        toast.success(`${required.title} updated`);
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
          form={FORM_ID}
          disabled={busy || !valid}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {busy ? "Saving…" : isNew ? "Add service" : "Save changes"}
        </button>
      </div>
    </div>
  );

  return (
    <Modal
      title={isNew ? "Add service" : `Edit ${service.title}`}
      subtitle={isNew ? "Create a new service" : "Update how this service appears on the website"}
      icon={<BriefcaseBusiness className="h-5 w-5" />}
      size="max-w-2xl"
      footer={footer}
      onClose={requestClose}
    >
      <form id={FORM_ID} onSubmit={submit} className="space-y-4">
        <Section icon={Info} title="Details" description="What visitors read about the service.">
          <Field label="Title" required counter={`${form.title.length}/100`} error={fieldError("title")}>
            <input value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={100} placeholder="e.g. Visa & Air Ticket" className={inputClass} autoFocus />
          </Field>
          <Field label="Description" required counter={`${form.description.length}/300`} error={fieldError("description")}>
            <textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={300} placeholder="One or two short sentences" className={inputClass} />
          </Field>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">Delivered by</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {PROVIDERS.map(({ value, title, text, ProviderIcon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={form.deliveredBy === value}
                  onClick={() => set("deliveredBy", value)}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 ${
                    form.deliveredBy === value
                      ? "border-indigo-500 bg-indigo-50/60 dark:border-indigo-500/60 dark:bg-indigo-500/10"
                      : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"
                  }`}
                >
                  <ProviderIcon className={`h-5 w-5 shrink-0 ${form.deliveredBy === value ? "text-indigo-600 dark:text-indigo-300" : "text-slate-400"}`} />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{text}</span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        </Section>

        <Section icon={Sparkles} title="Icons" description="The Services page and the home page use different styles.">
          <div>
            <Field label="Services page icon" hint="An emoji. Pick one below or paste your own." error={fieldError("icon")}>
              <input value={form.icon} onChange={(e) => set("icon", e.target.value)} maxLength={16} className={inputClass} />
            </Field>
            <div className="mt-2 flex flex-wrap gap-2">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  aria-label={`Use ${emoji} as the icon`}
                  aria-pressed={form.icon === emoji}
                  onClick={() => set("icon", emoji)}
                  className={`${pickClass(form.icon === emoji)} text-xl`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">Home page icon</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {HOME_ICONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-label={`Use the ${name} icon`}
                  title={name}
                  aria-pressed={form.homeIcon === name}
                  onClick={() => set("homeIcon", name)}
                  className={pickClass(form.homeIcon === name)}
                >
                  <Icon name={name} className="h-5 w-5" />
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">Used only if the service is on the home page.</p>
          </fieldset>
        </Section>

        <Section icon={Eye} title="Visibility" description="Control where this service appears.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
            <Toggle icon={House} title="Featured" description="Shown on the home page" checked={form.isFeatured} onChange={(v) => set("isFeatured", v)} />
          </div>
          <div className="sm:w-1/2 sm:pr-1.5">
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
