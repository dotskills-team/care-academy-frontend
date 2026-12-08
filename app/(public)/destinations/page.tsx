import Link from "next/link";
import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import Flag from "@/components/Flag";
import { getCountries } from "@/lib/api/countries";
import { getContinents } from "@/lib/api/continents";
import { continentsWithCountries } from "@/lib/continents";

export const metadata = { title: "Study Destinations" };

type SearchParams = Record<string, string | string[] | undefined>;

/** How many countries the default (popular) view shows. */
const POPULAR_COUNT = 6;
/** `?continent=all` lists every country; the server reserves "all" as a continent slug. */
const ALL = "all";

export default async function DestinationsPage({ searchParams }: { searchParams: SearchParams }) {
  // Without continents the page still lists countries, just without the chips
  const [all, allContinents] = await Promise.all([getCountries(), getContinents().catch(() => [])]);
  // The full list is short, so it is fetched once and filtered here; the chips need the
  // counts of every continent anyway.
  const continents = continentsWithCountries(allContinents, all);
  const raw = searchParams.continent;
  const param = Array.isArray(raw) ? raw[0] : raw;
  const selected = continents.find((c) => c.slug === param);
  const showAll = !selected && param === ALL;
  // Default view (no or unknown continent): the first few in the admin's display order,
  // which the API already applies. There is no visit tracking, so "popular" means that order.
  const popular = !selected && !showAll;
  const countries = selected
    ? all.filter((c) => c.continent === selected.slug)
    : popular
      ? all.slice(0, POPULAR_COUNT)
      : all;

  return (
    <>
      <PageHero title="Study Destinations" subtitle="Explore top countries for your international education." />
      <section className="section">
        <div className="container">
          <SectionHeading
            center
            eyebrow={selected ? selected.name : popular ? "Popular" : "Countries"}
            title={
              selected ? `Study in ${selected.name}` : popular ? "Most Popular Destinations" : "All Destinations"
            }
          />
          {continents.length > 0 && (
            <nav aria-label="Filter by continent" className="-mt-2 mb-10 flex flex-wrap justify-center gap-2">
              <ContinentChip href="/destinations" active={popular} label="Popular" />
              {continents.map((c) => (
                <ContinentChip
                  key={c.slug}
                  href={`/destinations?continent=${encodeURIComponent(c.slug)}`}
                  active={selected?.slug === c.slug}
                  label={c.name}
                  emoji={c.emoji || undefined}
                  count={c.count}
                />
              ))}
              <ContinentChip href={`/destinations?continent=${ALL}`} active={showAll} label="All" count={all.length} />
            </nav>
          )}
          {countries.length === 0 && (
            <p className="py-16 text-center text-slate-500">Destinations will be listed here soon.</p>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {countries.map((d) => (
              <Link key={d.slug} href={`/destinations/${d.slug}`} className="card group overflow-hidden">
                <div className="relative h-48 w-full overflow-hidden bg-brand-700">
                  {d.image && (
                    <Image src={d.image} alt={`Study in ${d.name}`} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-900/70 to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold"><Flag code={d.code} name={d.name} className="h-4 w-6" /> {d.name}</span>
                </div>
                <div className="p-5">
                  <p className="line-clamp-3 text-sm text-slate-600">{d.intro}</p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="font-semibold text-brand-700">View details →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {popular && all.length > countries.length && (
            <div className="mt-10 text-center">
              <Link
                href={`/destinations?continent=${ALL}`}
                scroll={false}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-brand-600 px-6 text-sm font-semibold text-brand-700 transition hover:bg-brand-600 hover:text-white"
              >
                View all {all.length} destinations →
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function ContinentChip({
  href,
  active,
  label,
  emoji,
  count,
}: {
  href: string;
  active: boolean;
  label: string;
  emoji?: string;
  count?: number;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`inline-flex h-10 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-medium shadow-sm transition-colors ${
        active
          ? "border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-600/20"
          : "border-brand-300 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700"
      }`}
    >
      {emoji && <span aria-hidden>{emoji}</span>}
      {label}
      {count !== undefined && (
        <span className={`text-xs ${active ? "text-brand-600" : "text-slate-400"}`}>({count})</span>
      )}
    </Link>
  );
}

function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="bg-gradient-to-br from-brand-700 to-brand-800 text-white">
      <div className="container py-16 text-center">
        <h1 className="text-4xl font-bold">{title}</h1>
        {subtitle && <p className="mt-3 text-accent-300">{subtitle}</p>}
      </div>
    </section>
  );
}
