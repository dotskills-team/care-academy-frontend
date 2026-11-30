"use client";

import { useEffect, useState } from "react";
import { BookOpen, CircleCheck, Eye, FileText, ImageIcon, Info, Newspaper, Star } from "lucide-react";
import { toast } from "sonner";
import ContentManager from "./ContentManager";
import FormShell from "./FormShell";
import { LeadIcon, MainCell, formatDate } from "./parts";
import Icon from "@/components/Icon";
import { Field, Section, Toggle, inputClass } from "@/components/admin/ui/FormControls";
import ImagePicker from "@/components/admin/ui/ImagePicker";
import { useResourceMutations } from "@/lib/admin/resources";
import { articlesApi, type AdminArticle, type ArticlePayload } from "@/lib/api/adminResources";
import { assetUrl } from "@/lib/api/client";
import type { ArticleKind } from "@/lib/api/resources";
import { ApiError } from "@/lib/api/types";

// Same limits as the API (media.constants.ts), checked here to fail before uploading
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_NAME = /\.(jpe?g|png|webp|gif)$/i;

// lucide-react names for the guide cards
const GUIDE_ICONS = ["BookOpen", "Map", "ShieldCheck", "PenLine", "Award", "Wallet", "PlaneTakeoff", "GraduationCap", "FileText", "Compass", "Globe", "Home"];

const KINDS: { value: ArticleKind; title: string; text: string; KindIcon: React.ElementType }[] = [
  { value: "guide", title: "Guide", text: "Step-by-step help, shown with an icon", KindIcon: BookOpen },
  { value: "blog", title: "Blog post", text: "News and advice, shown with a cover image", KindIcon: Newspaper },
];

function ArticleForm({ article, onClose }: { article?: AdminArticle; onClose: () => void }) {
  const [initial] = useState(() => ({
    kind: (article?.kind ?? "guide") as ArticleKind,
    title: article?.title ?? "",
    excerpt: article?.excerpt ?? "",
    content: article?.content ?? "",
    category: article?.category ?? "",
    icon: article?.icon ?? "",
    image: article?.image ?? "",
    publishedAt: article?.publishedAt ?? "",
    order: String(article?.order ?? ""),
    isFeatured: article?.isFeatured ?? false,
    isPublished: article?.isPublished ?? false,
  }));
  const [form, setForm] = useState(initial);
  const set = <K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const isGuide = form.kind === "guide";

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

  const { create, update } = useResourceMutations(articlesApi);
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
    const payload: ArticlePayload = {
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      category: form.category.trim(),
      ...(isGuide ? { icon: form.icon } : { isFeatured: form.isFeatured }),
      // Left empty, the API dates the article when it is first published
      publishedAt: form.publishedAt,
      ...(form.order.trim() === "" ? {} : { order: Number(form.order) }),
      isPublished: form.isPublished,
    };
    const file = !isGuide ? (imageFile ?? undefined) : undefined;
    // Sent only when changed: "" removes the image, a URL picks one from the library
    if (!isGuide && !file && form.image !== initial.image) payload.image = form.image;

    return article
      ? update.mutateAsync({ id: article._id, payload, file })
      : create.mutateAsync({ payload: { ...payload, kind: form.kind }, file });
  }

  return (
    <FormShell
      formId="article-form"
      title={article ? "Edit article" : "Add article"}
      subtitle="A guide or blog post on the Resources page"
      icon={<FileText className="h-5 w-5" />}
      size="max-w-3xl"
      busy={busy}
      dirty={!!imageFile || JSON.stringify(form) !== JSON.stringify(initial)}
      missing={[
        form.title.trim().length < 5 && "title (5+ characters)",
        form.excerpt.trim().length < 10 && "summary (10+ characters)",
        form.content.trim().length < 20 && "content (20+ characters)",
      ].filter((m): m is string => !!m)}
      submitLabel={article ? "Save changes" : "Add article"}
      successMessage={article ? "Article updated" : "Article added"}
      onSave={save}
      onClose={onClose}
    >
      <Section icon={Info} title="Basics" description="The type, title and summary.">
        {/* The type cannot change after the article is created */}
        {!article && (
          <div className="grid gap-3 sm:grid-cols-2">
            {KINDS.map(({ value, title, text, KindIcon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={form.kind === value}
                onClick={() => set("kind", value)}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 ${
                  form.kind === value
                    ? "border-brand-500 bg-brand-50/60 dark:border-brand-500/60 dark:bg-brand-500/10"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"
                }`}
              >
                <KindIcon className={`h-5 w-5 shrink-0 ${form.kind === value ? "text-brand-600 dark:text-brand-300" : "text-slate-400"}`} />
                <span>
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{text}</span>
                </span>
              </button>
            ))}
          </div>
        )}
        <Field label="Title" required counter={`${form.title.length}/150`} hint="Use English letters or numbers: the page address is made from the title." error={fieldError("title")}>
          <input value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={150} className={inputClass} autoFocus />
        </Field>
        <Field label="Summary" required counter={`${form.excerpt.length}/300`} error={fieldError("excerpt")}>
          <textarea rows={2} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} maxLength={300} className={inputClass} />
        </Field>
        <Field label={isGuide ? "Topic" : "Category"} hint="e.g. Visa, Funding, Student life" error={fieldError("category")}>
          <input value={form.category} onChange={(e) => set("category", e.target.value)} maxLength={40} className={inputClass} />
        </Field>
      </Section>

      <Section icon={FileText} title="Content" description="Plain text. HTML is not supported.">
        <Field
          label="Article text"
          required
          counter={`${form.content.length}/15000`}
          hint="Leave a blank line between paragraphs. Start a line with ## for a heading, or with a dash and a space for a list item."
          error={fieldError("content")}
        >
          <textarea rows={14} value={form.content} onChange={(e) => set("content", e.target.value)} maxLength={15000} className={inputClass} />
        </Field>
      </Section>

      {isGuide ? (
        <Section icon={BookOpen} title="Icon" description="Shown on the guide card.">
          <div className="flex flex-wrap gap-2">
            {GUIDE_ICONS.map((name) => (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={`Use the ${name} icon`}
                aria-pressed={form.icon === name}
                onClick={() => set("icon", name)}
                className={`grid h-10 w-10 place-items-center rounded-lg border transition focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 ${
                  form.icon === name
                    ? "border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
                    : "border-slate-200 text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:text-slate-300"
                }`}
              >
                <Icon name={name} className="h-5 w-5" />
              </button>
            ))}
          </div>
        </Section>
      ) : (
        <Section icon={ImageIcon} title="Cover image" description="Shown on the blog card and at the top of the post.">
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
      )}

      <Section icon={Eye} title="Publishing" description="Control when and where this article appears.">
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle icon={Eye} title="Published" description="Visible on the website" checked={form.isPublished} onChange={(v) => set("isPublished", v)} />
          {!isGuide && (
            <Toggle icon={Star} title="Featured" description="Shown first, as the large card" checked={form.isFeatured} onChange={(v) => set("isFeatured", v)} />
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Publish date" hint="Left empty, the day it is first published is used." error={fieldError("publishedAt")}>
            <input type="date" value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} className={inputClass} />
          </Field>
          {isGuide && (
            <Field label="Display order" hint="Lower numbers come first." error={fieldError("order")}>
              <input type="number" min={0} max={10000} step={1} value={form.order} onChange={(e) => set("order", e.target.value)} className={inputClass} />
            </Field>
          )}
        </div>
      </Section>
    </FormShell>
  );
}

export default function ArticlesManager() {
  return (
    <ContentManager
      client={articlesApi}
      resource="article"
      title="Articles"
      description="Guides and blog posts on the Resources page."
      noun="article"
      sort="-createdAt"
      searchPlaceholder="Search by title, summary or topic…"
      filters={[
        {
          param: "kind",
          label: "Filter by type",
          all: "All types",
          options: [{ value: "guide", label: "Guides" }, { value: "blog", label: "Blog posts" }],
        },
      ]}
      statCards={(s) => [
        { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
        { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
        { label: "Guides", hint: "All guides", value: s?.guides ?? 0, icon: BookOpen, tone: "indigo" },
        { label: "Blog Posts", hint: "All posts", value: s?.posts ?? 0, icon: Newspaper, tone: "amber" },
      ]}
      itemName={(a) => a.title}
      renderMain={(a) => (
        <MainCell
          lead={
            a.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(a.image)} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
            ) : (
              <LeadIcon><Icon name={a.icon || "FileText"} className="h-5 w-5" /></LeadIcon>
            )
          }
          title={a.title}
          subtitle={a.excerpt}
        />
      )}
      columns={[
        { header: "Type", render: (a) => (a.kind === "guide" ? "Guide" : a.isFeatured ? "Blog · Featured" : "Blog") },
        { header: "Topic", render: (a) => a.category || "—" },
        { header: "Updated", render: (a) => formatDate(a.updatedAt) },
      ]}
      viewHref={(a) => `/resources/${a.slug}`}
      renderForm={(a, onClose) => <ArticleForm article={a} onClose={onClose} />}
    />
  );
}
