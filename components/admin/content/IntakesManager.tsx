"use client";

import { useState } from "react";
import { CalendarDays, CircleCheck, Clock, Eye, FileText, Info } from "lucide-react";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell } from "./parts";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import { useAdminCountries } from "@/lib/admin/countries";
import { useResourceMutations } from "@/lib/admin/resources";
import { intakesApi, type AdminIntake } from "@/lib/api/adminResources";
import type { IntakeStatus } from "@/lib/api/resources";
import { ApiError } from "@/lib/api/types";
import { formatDay } from "@/lib/formatDay";

const statusStyles: Record<IntakeStatus, string> = {
  Open: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  "Closing soon": "bg-accent-100 text-accent-700 dark:bg-accent-500/20 dark:text-accent-300",
  Upcoming: "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300",
  Closed: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

function IntakeForm({ intake, onClose }: { intake?: AdminIntake; onClose: () => void }) {
  const [initial] = useState(() => ({
    title: intake?.title ?? "",
    countries: intake?.countries.map((c) => c._id) ?? [],
    opensAt: intake?.opensAt ?? "",
    deadline: intake?.deadline ?? "",
    isPublished: intake?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const countries = useAdminCountries({ page: 1, limit: 100 });
  const { create, update } = useResourceMutations(intakesApi);
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  const toggleCountry = (id: string) =>
    set("countries", form.countries.includes(id) ? form.countries.filter((c) => c !== id) : [...form.countries, id]);

  const datesOutOfOrder = !!form.opensAt && !!form.deadline && form.opensAt > form.deadline;

  function save() {
    const payload = {
      title: form.title.trim(),
      countries: form.countries,
      opensAt: form.opensAt,
      deadline: form.deadline,
      isPublished: form.isPublished,
    };
    return intake ? update.mutateAsync({ id: intake._id, payload }) : create.mutateAsync({ payload });
  }

  return (
    <FormShell
      formId="intake-form"
      title={intake ? "Edit intake" : "Add intake"}
      subtitle="A row in the intake calendar"
      icon={<CalendarDays className="h-5 w-5" />}
      busy={create.isPending || update.isPending}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.title.trim().length < 2 && "name",
        form.countries.length === 0 && "at least one country",
        !form.deadline && "deadline",
        datesOutOfOrder && "an opening date before the deadline",
      ].filter((m): m is string => !!m)}
      submitLabel={intake ? "Save changes" : "Add intake"}
      successMessage={intake ? "Intake updated" : "Intake added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Intake" description="The name and the countries it applies to.">
        <Field label="Name" required counter={`${form.title.length}/80`} error={fieldError("title")}>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={80} placeholder="e.g. Autumn 2027 (September)" className={inputClass} autoFocus />
        </Field>
        <fieldset>
          <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Countries<span className="ml-0.5 text-rose-500">*</span>
          </legend>
          {countries.isPending ? (
            <p className="mt-2 text-sm text-slate-500">Loading countries…</p>
          ) : countries.error ? (
            <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">
              Could not load the countries. Your role needs permission to view them.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {countries.data.countries.map((c) => {
                const selected = form.countries.includes(c._id);
                return (
                  <button
                    key={c._id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleCountry(c._id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 ${
                      selected
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {c.name}{c.isPublished ? "" : " (draft)"}
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>
      </Section>
      <Section icon={CalendarDays} title="Dates" description="The status on the website is worked out from these.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Applications open" hint="Leave empty if they are already open." error={fieldError("opensAt")}>
            <input type="date" value={form.opensAt} onChange={(e) => set("opensAt", e.target.value)} className={inputClass} />
          </Field>
          <Field label="Apply by" required hint="After this day it leaves the website." error={fieldError("deadline")}>
            <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className={inputClass} />
          </Field>
        </div>
      </Section>
      <Section icon={Eye} title="Visibility" description="Control whether visitors see this intake.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
      </Section>
    </FormShell>
  );
}

export default function IntakesManager() {
  return (
    <ContentManager
      client={intakesApi}
      resource="intakeEvent"
      title="Intake Calendar"
      description="Intakes and application deadlines on the Resources page."
      noun="intake"
      sort="deadline title"
      searchPlaceholder="Search by name…"
      statCards={(s) => [
        { label: "Total Intakes", hint: "All entries", value: s?.total ?? 0, icon: CalendarDays, tone: "indigo" },
        { label: "Published", hint: "Marked for the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Closing Soon", hint: "Deadline within 30 days", value: s?.closingSoon ?? 0, icon: Clock, tone: "amber" },
        { label: "Closed", hint: "Deadline passed", value: s?.closed ?? 0, icon: FileText, tone: "rose" },
      ]}
      itemName={(i) => i.title}
      renderMain={(i) => (
        <MainCell
          lead={<LeadIcon><CalendarDays className="h-5 w-5" /></LeadIcon>}
          title={i.title}
          subtitle={i.countries.map((c) => c.name).join(", ") || "No countries"}
        />
      )}
      columns={[
        { header: "Apply by", render: (i) => formatDay(i.deadline) },
        {
          header: "Calendar",
          render: (i) => (
            <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[i.status]}`}>
              {i.status}
            </span>
          ),
        },
      ]}
      viewHref={() => "/resources#intakes"}
      renderForm={(i, onClose) => <IntakeForm intake={i} onClose={onClose} />}
    />
  );
}
