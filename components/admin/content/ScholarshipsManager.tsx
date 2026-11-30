"use client";

import { useState } from "react";
import { Award, CircleCheck, Clock, Eye, Info, Link2Off, Wallet } from "lucide-react";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell } from "./parts";
import { ChipGroup, Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import { useAdminCountries } from "@/lib/admin/countries";
import { useResourceMutations } from "@/lib/admin/resources";
import { scholarshipsApi, type AdminScholarship, type ScholarshipPayload } from "@/lib/api/adminResources";
import { ApiError } from "@/lib/api/types";
import { formatDay } from "@/lib/formatDay";
import { STUDY_LEVELS } from "@/lib/universityOptions";

const WEB_LINK = /^https?:\/\/\S+$/i;

function ScholarshipForm({ scholarship, onClose }: { scholarship?: AdminScholarship; onClose: () => void }) {
  const [initial] = useState(() => ({
    name: scholarship?.name ?? "",
    // null when the country has been deleted: another one has to be chosen
    country: scholarship?.country?._id ?? "",
    levels: scholarship?.levels ?? [],
    amount: scholarship?.amount ?? "",
    provider: scholarship?.provider ?? "",
    deadline: scholarship?.deadline ?? "",
    link: scholarship?.link ?? "",
    order: String(scholarship?.order ?? ""),
    isPublished: scholarship?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const countries = useAdminCountries({ page: 1, limit: 100 });
  const { create, update } = useResourceMutations(scholarshipsApi);
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  const badLink = !!form.link.trim() && !WEB_LINK.test(form.link.trim());

  function save() {
    const payload: ScholarshipPayload = {
      name: form.name.trim(),
      country: form.country,
      levels: form.levels,
      amount: form.amount.trim(),
      provider: form.provider.trim(),
      deadline: form.deadline,
      link: form.link.trim(),
      // Left empty, the API puts a new scholarship at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };
    return scholarship
      ? update.mutateAsync({ id: scholarship._id, payload })
      : create.mutateAsync({ payload });
  }

  return (
    <FormShell
      formId="scholarship-form"
      title={scholarship ? "Edit scholarship" : "Add scholarship"}
      subtitle="Shown under Scholarships Available on the home page"
      icon={<Award className="h-5 w-5" />}
      busy={create.isPending || update.isPending}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.name.trim().length < 2 && "name",
        !form.country && "country",
        form.levels.length === 0 && "at least one study level",
        form.amount.trim().length < 2 && "amount",
        badLink && "a link starting with http:// or https://",
      ].filter((m): m is string => !!m)}
      submitLabel={scholarship ? "Save changes" : "Add scholarship"}
      successMessage={scholarship ? "Scholarship updated" : "Scholarship added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Scholarship" description="Enter the details as the official source states them.">
        <Field label="Name" required counter={`${form.name.length}/120`} error={fieldError("name")}>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={120} className={inputClass} autoFocus />
        </Field>
        <Field
          label="Country"
          required
          error={
            countries.error
              ? "Could not load the countries. Your role needs permission to view them."
              : fieldError("country")
          }
        >
          <select value={form.country} onChange={(e) => set("country", e.target.value)} disabled={!countries.data} className={inputClass}>
            <option value="">{countries.isPending ? "Loading countries…" : "Choose a country"}</option>
            {countries.data?.countries.map((c) => (
              <option key={c._id} value={c._id}>{c.name}{c.isPublished ? "" : " (draft)"}</option>
            ))}
          </select>
        </Field>
        <ChipGroup label="Study levels *" options={STUDY_LEVELS} value={form.levels} onChange={(v) => set("levels", v)} />
        <Field label="Awarded by" counter={`${form.provider.length}/120`} hint="Optional. The university, government or foundation." error={fieldError("provider")}>
          <input value={form.provider} onChange={(e) => set("provider", e.target.value)} maxLength={120} className={inputClass} />
        </Field>
      </Section>

      <Section icon={Wallet} title="Award" description="What it is worth and how to apply.">
        <Field label="Amount" required counter={`${form.amount.length}/60`} error={fieldError("amount")}>
          <input value={form.amount} onChange={(e) => set("amount", e.target.value)} maxLength={60} placeholder="e.g. Up to 100% tuition" className={inputClass} />
        </Field>
        <Field label="Apply by" hint="Leave empty if there is no fixed date. After this day it leaves the website." error={fieldError("deadline")}>
          <input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className={inputClass} />
        </Field>
        <Field
          label="Official link"
          hint="Optional. Where visitors can check the rules."
          error={badLink ? "The address must start with http:// or https://" : fieldError("link")}
        >
          <input type="url" value={form.link} onChange={(e) => set("link", e.target.value)} maxLength={300} placeholder="https://" className={inputClass} />
        </Field>
      </Section>

      <Section icon={Eye} title="Visibility" description="Control where this scholarship appears.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
        <Field label="Display order" hint="Lower numbers come first. A new one left empty goes to the end." error={fieldError("order")}>
          <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
        </Field>
      </Section>
    </FormShell>
  );
}

export default function ScholarshipsManager() {
  return (
    <ContentManager
      client={scholarshipsApi}
      resource="scholarship"
      title="Scholarships"
      description="The scholarships on the home page."
      noun="scholarship"
      sort="order createdAt"
      searchPlaceholder="Search by name, awarding body or amount…"
      statCards={(s) => [
        { label: "Total", hint: "All entries", value: s?.total ?? 0, icon: Award, tone: "indigo" },
        { label: "Published", hint: "Marked for the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Expired", hint: "Deadline passed", value: s?.expired ?? 0, icon: Clock, tone: "rose" },
        { label: "No Link", hint: "No official source", value: s?.missingLink ?? 0, icon: Link2Off, tone: "amber" },
      ]}
      itemName={(s) => s.name}
      renderMain={(s) => (
        <MainCell
          lead={<LeadIcon><Award className="h-5 w-5" /></LeadIcon>}
          title={s.name}
          subtitle={[s.country?.name ?? "Country deleted", s.levels.join(", ")].join(" · ")}
        />
      )}
      columns={[
        { header: "Amount", render: (s) => s.amount },
        {
          header: "Apply by",
          render: (s) =>
            s.isExpired ? (
              <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Expired {formatDay(s.deadline)}
              </span>
            ) : s.deadline ? (
              formatDay(s.deadline)
            ) : (
              "No fixed date"
            ),
        },
        { header: "Order", render: (s) => s.order },
      ]}
      viewHref={() => "/#scholarships"}
      renderForm={(s, onClose) => <ScholarshipForm scholarship={s} onClose={onClose} />}
    />
  );
}
