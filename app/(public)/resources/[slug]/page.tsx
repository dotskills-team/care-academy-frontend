import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import InquiryFormSection from "@/components/InquiryFormSection";
import ArticleBody from "@/components/resources/ArticleBody";
import { getArticle } from "@/lib/api/resources";
import { formatDay } from "@/lib/formatDay";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle(params.slug);
  if (!article) return { title: "Resources" };
  return { title: article.title, description: article.excerpt.slice(0, 160) };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle(params.slug);
  if (!article) notFound();

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-800 text-white">
        <div className="container max-w-4xl py-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-400">
            {article.category || (article.kind === "guide" ? "Guide" : "Blog")}
          </p>
          <h1 className="mt-3 break-words text-3xl font-bold md:text-4xl">{article.title}</h1>
          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-brand-100">
            {article.publishedAt && <time dateTime={article.publishedAt}>{formatDay(article.publishedAt)}</time>}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {article.readMinutes} min read
            </span>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid gap-10 lg:grid-cols-3">
          <article className="min-w-0 lg:col-span-2">
            {article.image && (
              <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-3xl shadow-xl">
                <Image src={article.image} alt="" fill sizes="(max-width:1024px) 100vw, 66vw" className="object-cover" priority />
              </div>
            )}
            <p className="mb-8 border-l-4 border-accent-500 pl-4 text-lg leading-relaxed text-slate-600">{article.excerpt}</p>
            <ArticleBody content={article.content} />
            <Link href={article.kind === "guide" ? "/resources#guides" : "/resources#blog"} className="btn-outline mt-10">
              <ArrowLeft className="h-4 w-4" /> Back to Resources
            </Link>
          </article>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="mb-3 text-lg font-bold text-slate-900">Free Consultation</h2>
            <InquiryFormSection compact />
          </aside>
        </div>
      </section>
    </>
  );
}
