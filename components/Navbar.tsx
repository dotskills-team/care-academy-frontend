"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import Logo from "@/components/Logo";
import { nav, site } from "@/lib/data";
import type { ContinentCount } from "@/lib/continents";

const DESTINATIONS = "/destinations";

// "/" is active only on the home page; other items also cover their sub-pages
// (e.g. /destinations/germany keeps "Destinations" active).
function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const continentHref = (slug: string) => `${DESTINATIONS}?continent=${encodeURIComponent(slug)}`;

/**
 * `continents` are the continents that have published countries (from the public layout).
 * When it is empty (none set yet, or the API failed) Destinations is a plain link.
 */
export default function Navbar({ continents = [] }: { continents?: ContinentCount[] }) {
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pathname = usePathname() ?? "/";
  const hasMega = continents.length > 0;

  // A short delay, so moving the pointer from the link to the panel does not close it
  const openMega = () => {
    clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const closeMegaSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 120);
  };
  const closeMega = () => {
    clearTimeout(closeTimer.current);
    setMegaOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" aria-label={site.fullName}>
          <Logo priority />
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            const mega = hasMega && item.href === DESTINATIONS;
            const link = (
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={mega ? closeMega : undefined}
                className={`group relative inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                  active
                    ? "text-brand-700"
                    : mega && megaOpen
                      ? "bg-brand-50/70 text-brand-600"
                      : "text-slate-700 hover:bg-brand-50/70 hover:text-brand-600"
                }`}
              >
                {item.label}
                {mega && (
                  <ChevronDown
                    aria-hidden
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${megaOpen ? "rotate-180" : ""}`}
                  />
                )}
                {/* Underline uses the link's own text color (bg-current), so it always matches the text.
                    Grows left to right on hover, stays full on the active item. */}
                <span
                  aria-hidden
                  className={`absolute inset-x-3 bottom-1 h-[2px] origin-left rounded-full bg-current transition-transform duration-300 ease-out ${
                    active || (mega && megaOpen) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );

            if (!mega) return <div key={item.href}>{link}</div>;

            return (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={openMega}
                onMouseLeave={closeMegaSoon}
                onFocus={openMega}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeMega();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") closeMega();
                }}
              >
                {link}
                <div
                  className={`absolute left-1/2 top-full z-50 w-[34rem] -translate-x-1/2 pt-3 transition duration-200 ${
                    megaOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                  }`}
                >
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-brand-900/10">
                    <div className="border-b border-slate-100 bg-gradient-to-r from-brand-50 to-white px-5 py-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Study destinations by continent</p>
                    </div>
                    <ul className="grid grid-cols-2 gap-2 p-3">
                      {continents.map((c) => (
                        <li key={c.slug}>
                          <Link
                            href={continentHref(c.slug)}
                            onClick={closeMega}
                            tabIndex={megaOpen ? undefined : -1}
                            className="group/item flex items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/60 px-3 py-2.5 transition hover:border-brand-200 hover:bg-brand-100/70"
                          >
                            <span
                              aria-hidden
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-sm transition group-hover/item:shadow"
                            >
                              {c.emoji || "🌐"}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-slate-800 group-hover/item:text-brand-700">{c.name}</span>
                              <span className="block text-xs text-slate-500">
                                {c.count} {c.count === 1 ? "country" : "countries"}
                              </span>
                            </span>
                            <ArrowRight
                              aria-hidden
                              className="h-4 w-4 -translate-x-1 text-brand-600 opacity-0 transition group-hover/item:translate-x-0 group-hover/item:opacity-100"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={DESTINATIONS}
                      onClick={closeMega}
                      tabIndex={megaOpen ? undefined : -1}
                      className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
                    >
                      View all destinations <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        <a href={`tel:${site.phone}`} className="btn-accent hidden xl:inline-flex">
          <Phone className="h-4 w-4" /> {site.phone}
        </a>

        <button aria-label="Toggle menu" onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 xl:hidden">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white xl:hidden">
          <div className="container flex flex-col gap-1 py-4">
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <div key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-lg border-l-[3px] px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "border-accent-500 bg-brand-50 text-brand-700"
                        : "border-transparent text-slate-700 hover:border-accent-300 hover:bg-slate-50 hover:text-brand-600"
                    }`}
                  >
                    {item.label}
                  </Link>
                  {/* No hover on touch screens, so the continents are listed under Destinations */}
                  {item.href === DESTINATIONS && hasMega && (
                    <div className="ml-4 mt-1 grid grid-cols-2 gap-1 border-l border-slate-200 pl-3">
                      {continents.map((c) => (
                        <Link
                          key={c.slug}
                          href={continentHref(c.slug)}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-brand-600"
                        >
                          <span aria-hidden>{c.emoji || "🌐"}</span> {c.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <a href={`tel:${site.phone}`} className="btn-accent mt-2"><Phone className="h-4 w-4" /> {site.phone}</a>
          </div>
        </div>
      )}
    </header>
  );
}
