"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Eye, FileText, ImageIcon, ImageOff, Info, MessageSquareQuote } from "lucide-react";
import { toast } from "sonner";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell, formatDate } from "./parts";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import ImagePicker from "@/components/admin/ui/ImagePicker";
import { useResourceMutations } from "@/lib/admin/resources";
import { testimonialsApi, type AdminTestimonial, type TestimonialPayload } from "@/lib/api/adminResources";
import { assetUrl } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";

// Same limits as the API (media.constants.ts), checked here to fail before uploading
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_NAME = /\.(jpe?g|png|webp|gif)$/i;

function TestimonialForm({ testimonial, onClose }: { testimonial?: AdminTestimonial; onClose: () => void }) {
  const [initial] = useState(() => ({
    name: testimonial?.name ?? "",
    course: testimonial?.course ?? "",
    quote: testimonial?.quote ?? "",
    image: testimonial?.image ?? "",
    order: String(testimonial?.order ?? ""),
    isPublished: testimonial?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  // The picked file is only sent when the form is saved
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!imageFile) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const { create, update } = useResourceMutations(testimonialsApi);
  const busy = create.isPending || update.isPending;
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  function pickImage(file: File) {
    if (!IMAGE_NAME.test(file.name)) toast.error("Choose a JPG, PNG, WebP or GIF image.");
    else if (file.size > MAX_IMAGE_BYTES) toast.error("The image must be 10 MB or smaller.");
    else setImageFile(file);
  }

  // A library image replaces any file that was waiting to upload
  function chooseImage(url: string) {
    setImageFile(null);
    set("image", url);
  }

  // First drops a newly picked file; otherwise marks the saved image for removal
  function removeImage() {
    if (imageFile) setImageFile(null);
    else set("image", "");
  }

  function save() {
    const required = {
      name: form.name.trim(),
      course: form.course.trim(),
      quote: form.quote.trim(),
    };
    const payload: TestimonialPayload = {
      ...required,
      // Left empty, the API puts a new testimonial at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };
    // Sent only when changed: "" removes the photo, a URL picks one from the library
    if (!imageFile && form.image !== initial.image) payload.image = form.image;

    const file = imageFile ?? undefined;
    return testimonial
      ? update.mutateAsync({ id: testimonial._id, payload, file })
      : create.mutateAsync({ payload, file });
  }

  return (
    <FormShell
      formId="testimonial-form"
      title={testimonial ? "Edit testimonial" : "Add testimonial"}
      subtitle="Shown under Success Stories on the home page"
      icon={<MessageSquareQuote className="h-5 w-5" />}
      busy={busy}
      dirty={!!imageFile || JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.name.trim().length < 2 && "name",
        form.course.trim().length < 2 && "course",
        form.quote.trim().length < 10 && "quote (10+ characters)",
      ].filter((m): m is string => !!m)}
      submitLabel={testimonial ? "Save changes" : "Add testimonial"}
      successMessage={testimonial ? "Testimonial updated" : "Testimonial added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Student story" description="Use the student's own words, with their permission.">
        <Field label="Student name" required counter={`${form.name.length}/80`} error={fieldError("name")}>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={80} className={inputClass} autoFocus />
        </Field>
        <Field label="Course and destination" required counter={`${form.course.length}/120`} error={fieldError("course")}>
          <input value={form.course} onChange={(e) => set("course", e.target.value)} maxLength={120} placeholder="e.g. MSc in Data Science, Sweden" className={inputClass} />
        </Field>
        <Field label="Quote" required counter={`${form.quote.length}/500`} hint="Quotation marks are not needed." error={fieldError("quote")}>
          <textarea rows={5} value={form.quote} onChange={(e) => set("quote", e.target.value)} maxLength={500} className={inputClass} />
        </Field>
      </Section>

      <Section icon={ImageIcon} title="Photo" description="Optional. A square photo works best: it is shown in a small circle.">
        <ImagePicker
          src={preview || (form.image ? assetUrl(form.image) : "")}
          fileName={imageFile?.name}
          disabled={busy}
          error={fieldError("image")}
          onPick={pickImage}
          onChoose={chooseImage}
          onRemove={removeImage}
        />
      </Section>

      <Section icon={Eye} title="Visibility" description="Control where this testimonial appears.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
        <Field label="Display order" hint="Lower numbers come first. A new one left empty goes to the end." error={fieldError("order")}>
          <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
        </Field>
      </Section>
    </FormShell>
  );
}

export default function TestimonialsManager() {
  return (
    <ContentManager
      client={testimonialsApi}
      resource="testimonial"
      title="Testimonials"
      description="Student success stories on the home page."
      noun="testimonial"
      sort="order createdAt"
      searchPlaceholder="Search by name, course or quote…"
      statCards={(s) => [
        { label: "Total", hint: "All entries", value: s?.total ?? 0, icon: MessageSquareQuote, tone: "indigo" },
        { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
        { label: "No Photo", hint: "Shows an initial", value: s?.missingImage ?? 0, icon: ImageOff, tone: "amber" },
      ]}
      itemName={(t) => t.name}
      renderMain={(t) => (
        <MainCell
          lead={
            t.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(t.image)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
            ) : (
              <LeadIcon><span className="text-base font-bold">{t.name.charAt(0).toUpperCase()}</span></LeadIcon>
            )
          }
          title={t.name}
          subtitle={t.quote}
        />
      )}
      columns={[
        { header: "Course", render: (t) => t.course },
        { header: "Order", render: (t) => t.order },
        { header: "Updated", render: (t) => formatDate(t.updatedAt) },
      ]}
      viewHref={() => "/#success-stories"}
      renderForm={(t, onClose) => <TestimonialForm testimonial={t} onClose={onClose} />}
    />
  );
}
