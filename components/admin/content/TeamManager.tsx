"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Eye, FileText, ImageIcon, ImageOff, Info, Users } from "lucide-react";
import { toast } from "sonner";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell, formatDate } from "./parts";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import ImagePicker from "@/components/admin/ui/ImagePicker";
import { useResourceMutations } from "@/lib/admin/resources";
import { teamApi, type AdminTeamMember, type TeamMemberPayload } from "@/lib/api/adminResources";
import { assetUrl } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";

// Same limits as the API (media.constants.ts), checked here to fail before uploading
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_NAME = /\.(jpe?g|png|webp|gif)$/i;

function TeamMemberForm({ member, onClose }: { member?: AdminTeamMember; onClose: () => void }) {
  const [initial] = useState(() => ({
    name: member?.name ?? "",
    role: member?.role ?? "",
    image: member?.image ?? "",
    order: String(member?.order ?? ""),
    isPublished: member?.isPublished ?? false,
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

  const { create, update } = useResourceMutations(teamApi);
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
    const payload: TeamMemberPayload = {
      name: form.name.trim(),
      role: form.role.trim(),
      // Left empty, the API puts a new member at the end and keeps an existing position
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };
    // Sent only when changed: "" removes the photo, a URL picks one from the library
    if (!imageFile && form.image !== initial.image) payload.image = form.image;

    const file = imageFile ?? undefined;
    return member
      ? update.mutateAsync({ id: member._id, payload, file })
      : create.mutateAsync({ payload, file });
  }

  return (
    <FormShell
      formId="team-member-form"
      title={member ? "Edit team member" : "Add team member"}
      subtitle="Shown under Meet the Team on the About page"
      icon={<Users className="h-5 w-5" />}
      busy={busy}
      dirty={!!imageFile || JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.name.trim().length < 2 && "name",
        form.role.trim().length < 2 && "role",
      ].filter((m): m is string => !!m)}
      submitLabel={member ? "Save changes" : "Add member"}
      successMessage={member ? "Team member updated" : "Team member added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Details" description="How the person is introduced to visitors.">
        <Field label="Name" required counter={`${form.name.length}/80`} error={fieldError("name")}>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={80} className={inputClass} autoFocus />
        </Field>
        <Field label="Role" required counter={`${form.role.length}/80`} hint="Their job title. It does not change admin panel access." error={fieldError("role")}>
          <input value={form.role} onChange={(e) => set("role", e.target.value)} maxLength={80} placeholder="e.g. Head of Counselling" className={inputClass} />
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

      <Section icon={Eye} title="Visibility" description="Control where this person appears.">
        <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
        <Field label="Display order" hint="Lower numbers come first. A new one left empty goes to the end." error={fieldError("order")}>
          <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
        </Field>
      </Section>
    </FormShell>
  );
}

export default function TeamManager() {
  return (
    <ContentManager
      client={teamApi}
      resource="teamMember"
      title="Team"
      description="The people on the About page."
      noun="team member"
      sort="order createdAt"
      searchPlaceholder="Search by name or role…"
      statCards={(s) => [
        { label: "Total", hint: "All entries", value: s?.total ?? 0, icon: Users, tone: "indigo" },
        { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
        { label: "No Photo", hint: "Shows an initial", value: s?.missingImage ?? 0, icon: ImageOff, tone: "amber" },
      ]}
      itemName={(m) => m.name}
      renderMain={(m) => (
        <MainCell
          lead={
            m.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(m.image)} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover object-top" />
            ) : (
              <LeadIcon><span className="text-base font-bold">{m.name.charAt(0).toUpperCase()}</span></LeadIcon>
            )
          }
          title={m.name}
          subtitle={m.role}
        />
      )}
      columns={[
        { header: "Order", render: (m) => m.order },
        { header: "Updated", render: (m) => formatDate(m.updatedAt) },
      ]}
      viewHref={() => "/about#team"}
      renderForm={(m, onClose) => <TeamMemberForm member={m} onClose={onClose} />}
    />
  );
}
