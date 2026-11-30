import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock } from "lucide-react";
import Icon from "@/components/Icon";
import type { Article } from "@/lib/api/resources";
import { formatDay } from "@/lib/formatDay";

export function PostMeta({ date, minutes }: { date: string; minutes: number }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
      {date && <time dateTime={date}>{formatDay(date)}</time>}
      <span className="inline-flex items-center gap-1">
        <Clock className="h-3.5 w-3.5" /> {minutes} min read
      </span>
    </p>
  );
}

// A post without a cover shows its first letter on the navy background
function Cover({ post, sizes }: { post: Article; sizes: string }) {
  return post.image ? (
    <Image src={post.image} alt="" fill sizes={sizes} className="object-cover transition duration-500 group-hover:scale-105" />
  ) : (
    <span aria-hidden="true" className="grid h-full place-items-center text-5xl font-bold text-white/30">
      {post.title.charAt(0)}
    </span>
  );
}

export function GuideCard({ guide }: { guide: Article }) {
  return (
    <Link href={`/resources/${guide.slug}`} className="card card-accent group flex h-full flex-col p-6 pt-7">
      <span className="icon-badge"><Icon name={guide.icon || "BookOpen"} className="h-6 w-6" /></span>
      {guide.category && <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-brand-600">{guide.category}</p>}
      <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">{guide.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{guide.excerpt}</p>
      <span className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="h-3.5 w-3.5" /> {guide.readMinutes} min read
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
          Read guide <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

/** The large blog card */
export function LeadPostCard({ post }: { post: Article }) {
  return (
    <Link href={`/resources/${post.slug}`} className="card group flex h-full flex-col overflow-hidden">
      <div className="relative h-60 overflow-hidden bg-brand-700 sm:h-72 lg:h-auto lg:min-h-[18rem] lg:flex-1">
        <Cover post={post} sizes="(max-width:1024px) 100vw, 50vw" />
        {post.category && (
          <span className="absolute left-4 top-4 rounded-full bg-accent-500 px-3 py-1 text-xs font-semibold text-slate-900">{post.category}</span>
        )}
      </div>
      <div className="p-6">
        <PostMeta date={post.publishedAt} minutes={post.readMinutes} />
        <h3 className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-900">{post.title}</h3>
        <p className="mt-3 leading-relaxed text-slate-600">{post.excerpt}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
          Read article <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

/** The compact blog card beside the large one */
export function SidePostCard({ post }: { post: Article }) {
  return (
    <Link href={`/resources/${post.slug}`} className="card group flex h-full flex-col overflow-hidden sm:flex-row">
      <div className="relative h-44 shrink-0 overflow-hidden bg-brand-700 sm:h-auto sm:min-h-[10rem] sm:w-48">
        <Cover post={post} sizes="(max-width:640px) 100vw, 192px" />
      </div>
      <div className="min-w-0 p-5">
        {post.category && (
          <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">{post.category}</span>
        )}
        <h3 className="mt-2 break-words font-semibold text-slate-900">{post.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{post.excerpt}</p>
        <div className="mt-3">
          <PostMeta date={post.publishedAt} minutes={post.readMinutes} />
        </div>
      </div>
    </Link>
  );
}

/** Used on the all-articles page */
export function PostCard({ post }: { post: Article }) {
  return (
    <Link href={`/resources/${post.slug}`} className="card group flex h-full flex-col overflow-hidden">
      <div className="relative h-48 overflow-hidden bg-brand-700">
        <Cover post={post} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" />
      </div>
      <div className="p-5">
        {post.category && (
          <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">{post.category}</span>
        )}
        <h2 className="mt-2 break-words text-lg font-semibold text-slate-900">{post.title}</h2>
        <p className="mt-2 line-clamp-3 text-sm text-slate-600">{post.excerpt}</p>
        <div className="mt-4">
          <PostMeta date={post.publishedAt} minutes={post.readMinutes} />
        </div>
      </div>
    </Link>
  );
}
