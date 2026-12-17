"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CircleCheck, Eye, FileText, ImageIcon, Info, Link2, Megaphone, Radio } from "lucide-react";
import { toast } from "sonner";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell, formatDate } from "./parts";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import ImagePicker from "@/components/admin/ui/ImagePicker";
import { useResourceMutations } from "@/lib/admin/resources";
import { campaignsApi, type AdminCampaign, type CampaignPayload } from "@/lib/api/adminResources";
import { assetUrl } from "@/lib/api/client";
import { ApiError } from "@/lib/api/types";

// Same limits as the API (media.constants.ts, campaign.constants.ts)
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_NAME = /\.(jpe?g|png|webp|gif)$/i;
const BUTTON_LINK = /^(\/(?![/\\])\S*|https?:\/\/\S+)$/i;
const MAX_HIGHLIGHTS = 4;
const MAX_HIGHLIGHT_LENGTH = 30;
const MIN_SECONDS = 3;
const MAX_SECONDS = 60;
const MAX_REPEAT_MINUTES = 7 * 24 * 60;

// Suggestions for the button link; any other path or web address can be typed
const PAGES = [
  { value: "/#consultation-booking-form", label: "Consultation form" },
  { value: "/#scholarships", label: "Scholarships" },
  { value: "/destinations", label: "Destinations" },
  { value: "/universities", label: "Universities" },
  { value: "/programs", label: "Programs" },
  { value: "/services", label: "Services" },
  { value: "/contact", label: "Contact us" },
];

const toLines = (value: string) => value.split("\n").map((line) => line.trim()).filter(Boolean);

function CampaignForm({ campaign, onClose }: { campaign?: AdminCampaign; onClose: () => void }) {
  const [initial] = useState(() => ({
    title: campaign?.title ?? "",
    badge: campaign?.badge ?? "",
    text: campaign?.text ?? "",
    highlights: campaign?.highlights.join("\n") ?? "",
    buttonLabel: campaign?.buttonLabel ?? "",
    buttonLink: campaign?.buttonLink ?? "",
    autoCloseSeconds: String(campaign?.autoCloseSeconds ?? 5),
    repeatAfterMinutes: String(campaign?.repeatAfterMinutes ?? 30),
    startsOn: campaign?.startsOn ?? "",
    endsOn: campaign?.endsOn ?? "",
    image: campaign?.image ?? "",
    isPublished: campaign?.isPublished ?? false,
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

  const { create, update } = useResourceMutations(campaignsApi);
  const busy = create.isPending || update.isPending;
  const err = create.error ?? update.error;
  const fieldError = (field: string) => (err instanceof ApiError ? err.fieldMessage(field) : undefined);

  const highlights = toLines(form.highlights);
  const badHighlights =
    highlights.length > MAX_HIGHLIGHTS || highlights.some((h) => h.length > MAX_HIGHLIGHT_LENGTH);
  const badLink = !!form.buttonLink.trim() && !BUTTON_LINK.test(form.buttonLink.trim());
  const seconds = Number(form.autoCloseSeconds);
  const badSeconds = !Number.isInteger(seconds) || seconds < MIN_SECONDS || seconds > MAX_SECONDS;
  const repeatMinutes = Number(form.repeatAfterMinutes);
  const badRepeat =
    form.repeatAfterMinutes.trim() === "" || !Number.isInteger(repeatMinutes) || repeatMinutes < 0 || repeatMinutes > MAX_REPEAT_MINUTES;
  const badDates = !!form.startsOn && !!form.endsOn && form.endsOn < form.startsOn;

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
    const payload: CampaignPayload = {
      title: form.title.trim(),
      badge: form.badge.trim(),
      text: form.text.trim(),
      highlights,
      buttonLabel: form.buttonLabel.trim(),
      buttonLink: form.buttonLink.trim(),
      autoCloseSeconds: seconds,
      repeatAfterMinutes: repeatMinutes,
      startsOn: form.startsOn,
      endsOn: form.endsOn,
      isPublished: form.isPublished,
    };
    // Sent only when changed: "" removes the picture, a URL picks one from the library
    if (!imageFile && form.image !== initial.image) payload.image = form.image;

    const file = imageFile ?? undefined;
    return campaign
      ? update.mutateAsync({ id: campaign._id, payload, file })
      : create.mutateAsync({ payload, file });
  }

  return (
    <FormShell
      formId="campaign-form"
      title={campaign ? "Edit campaign" : "Add campaign"}
      subtitle="Shown as a popup when a visitor opens the website"
      icon={<Megaphone className="h-5 w-5" />}
      busy={busy}
      dirty={!!imageFile || JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.title.trim().length < 2 && "title",
        form.buttonLabel.trim().length < 2 && "button text",
        (!form.buttonLink.trim() || badLink) && "a valid button link",
        badHighlights && "shorter highlights",
        badSeconds && "a valid closing time",
        badRepeat && "a valid repeat time",
        badDates && "an end date after the start date",
      ].filter((m): m is string => !!m)}
      submitLabel={campaign ? "Save changes" : "Add campaign"}
      successMessage={campaign ? "Campaign updated" : "Campaign added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Content" description="What the popup says. Only the title is required here.">
        <Field label="Title" required counter={`${form.title.length}/80`} error={fieldError("title")}>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={80} className={inputClass} autoFocus />
        </Field>
        <Field label="Badge" hint="A short label on the picture, such as Admissions Open." error={fieldError("badge")}>
          <input value={form.badge} onChange={(e) => set("badge", e.target.value)} maxLength={40} className={inputClass} />
        </Field>
        <Field label="Description" counter={`${form.text.length}/250`} error={fieldError("text")}>
          <textarea rows={3} value={form.text} onChange={(e) => set("text", e.target.value)} maxLength={250} className={inputClass} />
        </Field>
        <Field
          label="Highlights"
          hint={`Optional. One per line, up to ${MAX_HIGHLIGHTS}.`}
          error={badHighlights ? `Up to ${MAX_HIGHLIGHTS} lines of ${MAX_HIGHLIGHT_LENGTH} characters each` : fieldError("highlights")}
        >
          <textarea rows={3} value={form.highlights} onChange={(e) => set("highlights", e.target.value)} placeholder={"Free counselling\nScholarship guidance"} className={inputClass} />
        </Field>
      </Section>

      <Section icon={Link2} title="Button" description="Where the popup sends the visitor.">
        <Field label="Button text" required error={fieldError("buttonLabel")}>
          <input value={form.buttonLabel} onChange={(e) => set("buttonLabel", e.target.value)} maxLength={40} placeholder="Apply Now" className={inputClass} />
        </Field>
        <Field
          label="Button link"
          required
          hint="Pick a page, or type a path like /universities or a full https:// address."
          error={badLink ? "Start with / or https://" : fieldError("buttonLink")}
        >
          <input list="campaign-pages" value={form.buttonLink} onChange={(e) => set("buttonLink", e.target.value)} maxLength={300} placeholder="/universities" className={inputClass} />
          <datalist id="campaign-pages">
            {PAGES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </datalist>
        </Field>
      </Section>

      <Section icon={ImageIcon} title="Picture" description="Optional. A wide picture works best.">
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

      <Section icon={CalendarDays} title="Timing" description="Dates are Bangladesh days. Leave them empty to run until unpublished.">
        <Field label="Start date" error={fieldError("startsOn")}>
          <input type="date" value={form.startsOn} onChange={(e) => set("startsOn", e.target.value)} className={inputClass} />
        </Field>
        <Field label="End date" hint="The popup still shows on this day." error={badDates ? "The end date is before the start date" : fieldError("endsOn")}>
          <input type="date" value={form.endsOn} min={form.startsOn || undefined} onChange={(e) => set("endsOn", e.target.value)} className={inputClass} />
        </Field>
        <Field
          label="Closes after (seconds)"
          error={badSeconds ? `A whole number from ${MIN_SECONDS} to ${MAX_SECONDS}` : fieldError("autoCloseSeconds")}
        >
          <input type="number" min={MIN_SECONDS} max={MAX_SECONDS} step={1} value={form.autoCloseSeconds} onChange={(e) => set("autoCloseSeconds", e.target.value)} className={inputClass} />
        </Field>
        <Field
          label="Show again after (minutes)"
          hint="How long until the same visitor sees the popup again. 0 shows it on every page load."
          error={badRepeat ? `A whole number from 0 to ${MAX_REPEAT_MINUTES}` : fieldError("repeatAfterMinutes")}
        >
          <input type="number" min={0} max={MAX_REPEAT_MINUTES} step={1} value={form.repeatAfterMinutes} onChange={(e) => set("repeatAfterMinutes", e.target.value)} className={inputClass} />
        </Field>
      </Section>

      <Section icon={Eye} title="Visibility" description="Only one campaign can run at a time.">
        <Toggle icon={Eye} title="Published" description="Shown on the website within its dates" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
      </Section>
    </FormShell>
  );
}

export default function CampaignsManager() {
  return (
    <ContentManager
      client={campaignsApi}
      resource="campaign"
      title="Campaign Popup"
      description="The popup visitors see when they open the website."
      noun="campaign"
      sort="-createdAt"
      searchPlaceholder="Search by title or badge…"
      statCards={(s) => [
        { label: "Total", hint: "All entries", value: s?.total ?? 0, icon: Megaphone, tone: "indigo" },
        { label: "Running", hint: "Published and in date", value: s?.running ?? 0, icon: Radio, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
        { label: "Ended", hint: "Past the end date", value: s?.ended ?? 0, icon: CircleCheck, tone: "amber" },
      ]}
      itemName={(c) => c.title}
      renderMain={(c) => (
        <MainCell
          lead={
            c.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(c.image)} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
            ) : (
              <LeadIcon><Megaphone className="h-5 w-5" /></LeadIcon>
            )
          }
          title={c.title}
          subtitle={`${c.buttonLabel} → ${c.buttonLink}`}
        />
      )}
      columns={[
        { header: "Dates", render: (c) => `${c.startsOn || "Any time"} to ${c.endsOn || "no end"}` },
        { header: "Schedule", render: (c) => c.schedule },
        { header: "Updated", render: (c) => formatDate(c.updatedAt) },
      ]}
      viewHref={() => "/"}
      renderForm={(c, onClose) => <CampaignForm campaign={c} onClose={onClose} />}
    />
  );
}
