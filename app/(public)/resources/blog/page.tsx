import Link from "next/link";
import { PostCard } from "@/components/resources/ArticleCards";
import { getArticles } from "@/lib/api/resources";

export const metadata = { title: "Blog" };

const PER_PAGE = 9;

export default async function BlogPage({ searchParams }: { searchParams: { page?: string | string[] } }) {
  const page = Math.max(1, Math.floor(Number(searchParams.page)) || 1);
  const { articles, totalPage } = await getArticles("blog", { page, limit: PER_PAGE });
  const pageHref = (target: number) => (target > 1 ? `/resources/blog?page=${target}` : "/resources/blog");

  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 to-brand-800 text-white">
        <div className="container py-16 text-center">
          <h1 className="text-4xl font-bold">Blog</h1>
          <p className="mt-3 text-accent-300">Advice and updates for students planning to study abroad.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {articles.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-slate-500">
              {page > 1 ? "There are no articles on this page." : "Articles are coming soon."}
            </p>
          )}

          {totalPage > 1 && (
            <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4 text-sm">
              {page > 1 && <Link href={pageHref(page - 1)} className="btn-outline">Previous</Link>}
              <span className="text-slate-500">Page {page} of {totalPage}</span>
              {page < totalPage && <Link href={pageHref(page + 1)} className="btn-outline">Next</Link>}
            </nav>
          )}

          <p className="mt-10 text-center">
            <Link href="/resources" className="text-sm font-semibold text-brand-700 hover:underline">← Back to Resources</Link>
          </p>
        </div>
      </section>
    </>
  );
}
