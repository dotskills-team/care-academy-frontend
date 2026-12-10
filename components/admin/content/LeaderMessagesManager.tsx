"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Eye, FileText, ImageIcon, ImageOff, Info, Quote } from "lucide-react";
import { toast } from "sonner";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { MainCell, formatDate } from "./parts";
import Avatar from "@/components/Avatar";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import ImagePicker from "@/components/admin/ui/ImagePicker";
import { useResourceMutations } from "@/lib/admin/resources";
import { leaderMessagesApi, type AdminLeaderMessage, type LeaderMessagePayload } from "@/lib/api/adminResources";
import { assetUrl } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";

// Same limits as the API (media.constants.ts), checked here to fail before uploading
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_NAME = /\.(jpe?g|png|webp|gif)$/i;

function LeaderMessageForm({ record, onClose }: { record?: AdminLeaderMessage; onClose: () => void }) {
  const [initial] = useState(() => ({
    designation: record?.designation ?? "",
    name: record?.name ?? "",
    message: record?.message ?? "",
    image: record?.image ?? "",
    order: String(record?.order ?? ""),
    isPublished: record?.isPublished ?? false,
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

  const { create, update } = useResourceMutations(leaderMessagesApi);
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
    const payload: LeaderMessagePayload = {
      designation: form.designation.trim(),
      name: form.name.trim(),
      message: form.message.trim(),
      // Left empty, the API puts a new message at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };
    // Sent only when changed: "" removes the photo, a URL picks one from the library
    if (!imageFile && form.image !== initial.image) payload.image = form.image;

    const file = imageFile ?? undefined;
    return record
      ? update.mutateAsync({ id: record._id, payload, file })
      : create.mutateAsync({ payload, file });
  }

  return (
    <FormShell
      formId="leader-message-form"
      title={record ? "Edit message" : "Add message"}
      subtitle="Shown above Meet the Team on the About page"
      icon={<Quote className="h-5 w-5" />}
      busy={busy}
      dirty={!!imageFile || JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.designation.trim().length < 2 && "designation",
        form.message.trim().length < 20 && "message",
      ].filter((m): m is string => !!m)}
      submitLabel={record ? "Save changes" : "Add message"}
      successMessage={record ? "Message updated" : "Message added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Message" description="Who is speaking and what they say.">
        <Field label="Designation" required counter={`${form.designation.length}/80`} error={fieldError("designation")}>
          <input value={form.designation} onChange={(e) => set("designation", e.target.value)} maxLength={80} placeholder="e.g. Chairman" className={inputClass} autoFocus />
        </Field>
        <Field label="Name" counter={`${form.name.length}/80`} hint="Optional. Left empty, no name is shown on the website." error={fieldError("name")}>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={80} className={inputClass} />
        </Field>
        <Field label="Message" required counter={`${form.message.length}/3000`} hint='Leave an empty line between paragraphs. "Warm regards" and the signature are added automatically.' error={fieldError("message")}>
          <textarea value={form.message} onChange={(e) => set("message", e.target.value)} maxLength={3000} rows={12} className={inputClass} />
        </Field>
      </Section>

      <Section icon={ImageIcon} title="Photo" description="Optional. A portrait (4:5) works best, with the face near the top.">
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

      <Section icon={Eye} title="Visibility" description="Control where this message appears.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
        <Field label="Display order" hint="Lower numbers come first. A new one left empty goes to the end." error={fieldError("order")}>
          <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
        </Field>
      </Section>
    </FormShell>
  );
}

export default function LeaderMessagesManager() {
  return (
    <ContentManager
      client={leaderMessagesApi}
      // Shares the team permissions, as the API does
      resource="teamMember"
      title="Leadership Messages"
      description="Messages from the CEO, Chairman, Director and others on the About page."
      noun="message"
      sort="order createdAt"
      searchPlaceholder="Search by designation or name…"
      statCards={(s) => [
        { label: "Total", hint: "All entries", value: s?.total ?? 0, icon: Quote, tone: "indigo" },
        { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
        { label: "No Photo", hint: "Shows an avatar", value: s?.missingImage ?? 0, icon: ImageOff, tone: "amber" },
      ]}
      itemName={(m) => m.name || m.designation}
      renderMain={(m) => (
        <MainCell
          lead={
            m.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(m.image)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover object-top" />
            ) : (
              <Avatar className="h-11 w-11 shrink-0 rounded-full" />
            )
          }
          title={m.designation}
          subtitle={m.name || "No name"}
        />
      )}
      columns={[
        { header: "Order", render: (m) => m.order },
        { header: "Updated", render: (m) => formatDate(m.updatedAt) },
      ]}
      viewHref={() => "/about#messages"}
      renderForm={(m, onClose) => <LeaderMessageForm record={m} onClose={onClose} />}
    />
  );
}
