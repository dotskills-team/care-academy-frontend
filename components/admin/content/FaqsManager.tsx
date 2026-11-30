"use client";

import { useState } from "react";
import { CircleCheck, CircleHelp, Eye, FileText, Info } from "lucide-react";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell, formatDate } from "./parts";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import { useResourceMutations } from "@/lib/admin/resources";
import { faqsApi, type AdminFaq } from "@/lib/api/adminResources";
import { ApiError } from "@/lib/api/types";

function FaqForm({ faq, onClose }: { faq?: AdminFaq; onClose: () => void }) {
  const [initial] = useState(() => ({
    question: faq?.question ?? "",
    answer: faq?.answer ?? "",
    order: String(faq?.order ?? ""),
    isPublished: faq?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const { create, update } = useResourceMutations(faqsApi);
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  function save() {
    const payload = {
      question: form.question.trim(),
      answer: form.answer.trim(),
      // Left empty, the API puts a new question at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };
    return faq ? update.mutateAsync({ id: faq._id, payload }) : create.mutateAsync({ payload });
  }

  return (
    <FormShell
      formId="faq-form"
      title={faq ? "Edit FAQ" : "Add FAQ"}
      subtitle="Shown on the home page and the Resources page"
      icon={<CircleHelp className="h-5 w-5" />}
      busy={create.isPending || update.isPending}
      dirty={JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.question.trim().length < 5 && "question (5+ characters)",
        form.answer.trim().length < 10 && "answer (10+ characters)",
      ].filter((m): m is string => !!m)}
      submitLabel={faq ? "Save changes" : "Add FAQ"}
      successMessage={faq ? "FAQ updated" : "FAQ added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Question and answer" description="What visitors read.">
        <Field label="Question" required counter={`${form.question.length}/200`} error={fieldError("question")}>
          <input value={form.question} onChange={(e) => set("question", e.target.value)} maxLength={200} className={inputClass} autoFocus />
        </Field>
        <Field label="Answer" required counter={`${form.answer.length}/1500`} error={fieldError("answer")}>
          <textarea rows={6} value={form.answer} onChange={(e) => set("answer", e.target.value)} maxLength={1500} className={inputClass} />
        </Field>
      </Section>
      <Section icon={Eye} title="Visibility" description="Control where this question appears.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
        <Field label="Display order" hint="Lower numbers come first. A new question left empty goes to the end." error={fieldError("order")}>
          <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
        </Field>
      </Section>
    </FormShell>
  );
}

export default function FaqsManager() {
  return (
    <ContentManager
      client={faqsApi}
      resource="faq"
      title="FAQs"
      description="Questions shown on the home page and the Resources page."
      noun="FAQ"
      sort="order question"
      searchPlaceholder="Search by question or answer…"
      statCards={(s) => [
        { label: "Total FAQs", hint: "All entries", value: s?.total ?? 0, icon: CircleHelp, tone: "indigo" },
        { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
      ]}
      itemName={(faq) => faq.question}
      renderMain={(faq) => (
        <MainCell lead={<LeadIcon><CircleHelp className="h-5 w-5" /></LeadIcon>} title={faq.question} subtitle={faq.answer} />
      )}
      columns={[
        { header: "Order", render: (faq) => faq.order },
        { header: "Updated", render: (faq) => formatDate(faq.updatedAt) },
      ]}
      viewHref={() => "/resources#faq"}
      renderForm={(faq, onClose) => <FaqForm faq={faq} onClose={onClose} />}
    />
  );
}
