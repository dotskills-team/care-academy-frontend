"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Eye, FileText, Handshake, ImageIcon, ImageOff, Info } from "lucide-react";
import { toast } from "sonner";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell, formatDate } from "./parts";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import ImagePicker from "@/components/admin/ui/ImagePicker";
import { useResourceMutations } from "@/lib/admin/resources";
import { partnersApi, type AdminPartner, type PartnerPayload } from "@/lib/api/adminResources";
import { assetUrl } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";

// Same limits as the API (media.constants.ts), checked here to fail before uploading
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_NAME = /\.(jpe?g|png|webp|gif)$/i;
const WEB_LINK = /^https?:\/\/\S+$/i;

function PartnerForm({ partner, onClose }: { partner?: AdminPartner; onClose: () => void }) {
  const [initial] = useState(() => ({
    name: partner?.name ?? "",
    website: partner?.website ?? "",
    image: partner?.image ?? "",
    order: String(partner?.order ?? ""),
    isPublished: partner?.isPublished ?? false,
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

  const { create, update } = useResourceMutations(partnersApi);
  const busy = create.isPending || update.isPending;
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  const badLink = !!form.website.trim() && !WEB_LINK.test(form.website.trim());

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
    const payload: PartnerPayload = {
      name: form.name.trim(),
      website: form.website.trim(),
      // Left empty, the API puts a new partner at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };
    // Sent only when changed: "" removes the logo, a URL picks one from the library
    if (!imageFile && form.image !== initial.image) payload.image = form.image;

    const file = imageFile ?? undefined;
    return partner
      ? update.mutateAsync({ id: partner._id, payload, file })
      : create.mutateAsync({ payload, file });
  }

  return (
    <FormShell
      formId="partner-form"
      title={partner ? "Edit partner" : "Add partner"}
      subtitle="Shown under Our Partners on the home page"
      icon={<Handshake className="h-5 w-5" />}
      busy={busy}
      dirty={!!imageFile || JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.name.trim().length < 2 && "name",
        badLink && "a website starting with http:// or https://",
      ].filter((m): m is string => !!m)}
      submitLabel={partner ? "Save changes" : "Add partner"}
      successMessage={partner ? "Partner updated" : "Partner added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Details" description="Only add organisations CARE really works with.">
        <Field label="Name" required counter={`${form.name.length}/120`} error={fieldError("name")}>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={120} className={inputClass} autoFocus />
        </Field>
        <Field
          label="Website"
          hint="Optional. The logo links to it."
          error={badLink ? "The address must start with http:// or https://" : fieldError("website")}
        >
          <input type="url" value={form.website} onChange={(e) => set("website", e.target.value)} maxLength={300} placeholder="https://" className={inputClass} />
        </Field>
      </Section>

      <Section icon={ImageIcon} title="Logo" description="Optional. A wide logo with some space around it works best. Without one the name is shown.">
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

      <Section icon={Eye} title="Visibility" description="Control where this partner appears.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
        <Field label="Display order" hint="Lower numbers come first. A new one left empty goes to the end." error={fieldError("order")}>
          <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
        </Field>
      </Section>
    </FormShell>
  );
}

export default function PartnersManager() {
  return (
    <ContentManager
      client={partnersApi}
      resource="partner"
      title="Partners"
      description="The partner logos on the home page."
      noun="partner"
      sort="order createdAt"
      searchPlaceholder="Search by name or website…"
      statCards={(s) => [
        { label: "Total", hint: "All entries", value: s?.total ?? 0, icon: Handshake, tone: "indigo" },
        { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
        { label: "No Logo", hint: "Shows the name", value: s?.missingImage ?? 0, icon: ImageOff, tone: "amber" },
      ]}
      itemName={(p) => p.name}
      renderMain={(p) => (
        <MainCell
          lead={
            p.image ? (
              // White in both themes: logos are usually made for a light background
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(p.image)} alt="" className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1 dark:border-slate-700" />
            ) : (
              <LeadIcon><span className="text-base font-bold">{p.name.charAt(0).toUpperCase()}</span></LeadIcon>
            )
          }
          title={p.name}
          subtitle={p.website || "No website"}
        />
      )}
      columns={[
        { header: "Order", render: (p) => p.order },
        { header: "Updated", render: (p) => formatDate(p.updatedAt) },
      ]}
      viewHref={() => "/#partners"}
      renderForm={(p, onClose) => <PartnerForm partner={p} onClose={onClose} />}
    />
  );
}
