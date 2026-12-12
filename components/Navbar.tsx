"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ChevronDown, ChevronRight, Menu, Phone, X } from "lucide-react";
import Flag from "@/components/Flag";
import Logo from "@/components/Logo";
import { nav, site } from "@/lib/data";
import { GROUPED_CONTINENT, serviceAnchor, studyInLabel, type MenuCountry, type MenuService } from "@/lib/menu";

const DESTINATIONS = "/destinations";
const SERVICES = "/services";

// "/" is active only on the home page; other items also cover their sub-pages
// (e.g. /destinations/germany keeps "Destinations" active).
function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const itemClass =
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-brand-50 hover:text-brand-700";

function CountryLinks({ countries, onSelect }: { countries: MenuCountry[]; onSelect: () => void }) {
  return (
    <ul>
      {countries.map((c) => (
        <li key={c.slug}>
          <Link href={`${DESTINATIONS}/${c.slug}`} onClick={onSelect} className={itemClass}>
            <span aria-hidden className="shrink-0">
              <Flag code={c.code} name={c.name} className="h-3.5 w-5" />
            </span>
            {studyInLabel(c.name)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DestinationList({ countries, onSelect }: { countries: MenuCountry[]; onSelect: () => void }) {
  // The UK is listed with the main destinations, not under Europe
  const inGroup = (c: MenuCountry) => c.continent === GROUPED_CONTINENT && c.code !== "gb";
  const grouped = countries.filter(inGroup);
  const others = countries.filter((c) => !inGroup(c));
  return (
    <>
      <CountryLinks countries={others} onSelect={onSelect} />
      {grouped.length > 0 && (
        <>
          <Link
            href={`${DESTINATIONS}?continent=${GROUPED_CONTINENT}`}
            onClick={onSelect}
            className="mt-1 flex items-center gap-2 border-t border-slate-100 px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-brand-600"
          >
            <span aria-hidden>
              <Flag code="eu" name="Europe" className="h-3 w-4" />
            </span>
            Europe
            <ChevronRight aria-hidden className="h-3.5 w-3.5" />
          </Link>
          <div className="pl-3">
            <CountryLinks countries={grouped} onSelect={onSelect} />
          </div>
        </>
      )}
    </>
  );
}

function ServiceList({ services, onSelect }: { services: MenuService[]; onSelect: () => void }) {
  return (
    <ul>
      {services.map((s) => (
        <li key={s.title}>
          <Link href={`${SERVICES}#${serviceAnchor(s.title)}`} onClick={onSelect} className={itemClass}>
            {s.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * `countries` and `services` are the published ones (from the public layout). When a list
 * is empty (nothing published, or the API failed) that item is a plain link.
 */
export default function Navbar({ countries = [], services = [] }: { countries?: MenuCountry[]; services?: MenuService[] }) {
  const [open, setOpen] = useState(false);
  // The href of the item whose dropdown is showing (desktop) or expanded (mobile)
  const [dropdown, setDropdown] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pathname = usePathname() ?? "/";

  // A short delay, so moving the pointer from the link to the panel does not close it
  const openDropdown = (href: string) => {
    clearTimeout(closeTimer.current);
    setDropdown(href);
  };
  const closeDropdownSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setDropdown(null), 120);
  };
  const closeDropdown = () => {
    clearTimeout(closeTimer.current);
    setDropdown(null);
  };
  const closeMobile = () => setOpen(false);

  const hasDropdown = (href: string) =>
    (href === DESTINATIONS && countries.length > 0) || (href === SERVICES && services.length > 0);
  const list = (href: string, onSelect: () => void) =>
    href === DESTINATIONS ? (
      <DestinationList countries={countries} onSelect={onSelect} />
    ) : (
      <ServiceList services={services} onSelect={onSelect} />
    );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" aria-label={site.fullName}>
          <Logo priority />
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            const menu = hasDropdown(item.href);
            const shown = menu && dropdown === item.href;
            const link = (
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={menu ? closeDropdown : undefined}
                className={`group relative inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                  active
                    ? "text-brand-700"
                    : shown
                      ? "bg-brand-50/70 text-brand-600"
                      : "text-slate-700 hover:bg-brand-50/70 hover:text-brand-600"
                }`}
              >
                {item.label}
                {menu && (
                  <ChevronDown
                    aria-hidden
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${shown ? "rotate-180" : ""}`}
                  />
                )}
                {/* Underline uses the link's own text color (bg-current), so it always matches the text.
                    Grows left to right on hover, stays full on the active item. */}
                <span
                  aria-hidden
                  className={`absolute inset-x-3 bottom-1 h-[2px] origin-left rounded-full bg-current transition-transform duration-300 ease-out ${
                    active || shown ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );

            if (!menu) return <div key={item.href}>{link}</div>;

            return (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => openDropdown(item.href)}
                onMouseLeave={closeDropdownSoon}
                onFocus={() => openDropdown(item.href)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeDropdown();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") closeDropdown();
                }}
              >
                {link}
                <div
                  className={`absolute left-0 top-full z-50 w-72 pt-3 transition duration-200 ${
                    shown ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                  }`}
                >
                  <div className="max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-brand-900/10">
                    {list(item.href, closeDropdown)}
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
              const menu = hasDropdown(item.href);
              const shown = menu && expanded === item.href;
              return (
                <div key={item.href}>
                  <div className="flex items-center gap-1">
                    <Link
                      href={item.href}
                      onClick={closeMobile}
                      aria-current={active ? "page" : undefined}
                      className={`block flex-1 rounded-lg border-l-[3px] px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "border-accent-500 bg-brand-50 text-brand-700"
                          : "border-transparent text-slate-700 hover:border-accent-300 hover:bg-slate-50 hover:text-brand-600"
                      }`}
                    >
                      {item.label}
                    </Link>
                    {/* No hover on touch screens, so the list opens with its own button */}
                    {menu && (
                      <button
                        type="button"
                        aria-label={`Show ${item.label} menu`}
                        aria-expanded={shown}
                        onClick={() => setExpanded(shown ? null : item.href)}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-50"
                      >
                        <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${shown ? "rotate-180" : ""}`} />
                      </button>
                    )}
                  </div>
                  {shown && <div className="ml-4 mt-1 border-l border-slate-200 pl-1">{list(item.href, closeMobile)}</div>}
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
