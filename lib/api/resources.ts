// Public data for /resources (guides, blog posts, downloads, intakes, FAQs) for server
// components. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch, resolveImage } from "./serverBase";
import type { ApiEnvelope } from "./types";

export type ArticleKind = "guide" | "blog";

export interface Article {
  _id: string;
  kind: ArticleKind;
  title: string;
  slug: string;
  excerpt: string;
  /** Topic or category label */
  category: string;
  /** Guides: a lucide-react icon name */
  icon: string;
  /** Blog posts: cover image */
  image: string;
  /** "YYYY-MM-DD" */
  publishedAt: string;
  readMinutes: number;
  /** Blog posts: shown first, as the large card */
  isFeatured: boolean;
  updatedAt: string;
}

export interface ArticleDetail extends Article {
  /** Plain text, see components/resources/ArticleBody.tsx */
  content: string;
}

export interface Download {
  _id: string;
  title: string;
  description: string;
  fileUrl: string;
  /** Upper-case extension, e.g. "PDF" */
  fileType: string;
  /** Bytes */
  fileSize: number;
  order: number;
  updatedAt: string;
}

export type IntakeStatus = "Upcoming" | "Open" | "Closing soon" | "Closed";

export interface IntakeEvent {
  _id: string;
  title: string;
  countries: { _id: string; name: string; slug: string }[];
  /** "YYYY-MM-DD", or "" */
  opensAt: string;
  /** "YYYY-MM-DD" */
  deadline: string;
  /** Worked out by the API from the dates */
  status: IntakeStatus;
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
  order: number;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const RESOURCES_TAG = "resources";

const withImageUrl = <T extends Article>(article: T): T => ({ ...article, image: resolveImage(article.image) });

async function load<T>(path: string, what: string): Promise<ApiEnvelope<T>> {
  const res = await liveFetch(path);
  if (!res.ok) throw new Error(`Failed to load ${what} (${res.status})`);
  return (await res.json()) as ApiEnvelope<T>;
}

export async function getArticles(kind: ArticleKind, { page = 1, limit = 10 } = {}) {
  const json = await load<Article[]>(`/article?kind=${kind}&page=${page}&limit=${limit}`, "articles");
  return {
    articles: json.data.map(withImageUrl),
    total: json.meta?.total ?? json.data.length,
    totalPage: Number(json.meta?.totalPage ?? 1),
  };
}

/** Resolves to null when there is no published article with this slug. */
export async function getArticle(slug: string): Promise<ArticleDetail | null> {
  const res = await liveFetch(`/article/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load the article (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<ArticleDetail>;
  return withImageUrl(json.data);
}

export async function getDownloads(): Promise<Download[]> {
  const { data } = await load<Download[]>("/download", "downloads");
  return data.map((file) => ({ ...file, fileUrl: resolveImage(file.fileUrl) }));
}

/** Published intakes whose deadline has not passed, soonest first. */
export const getIntakeEvents = async () => (await load<IntakeEvent[]>("/intake-event", "intakes")).data;

export const getFaqs = async () => (await load<Faq[]>("/faq", "FAQs")).data;
