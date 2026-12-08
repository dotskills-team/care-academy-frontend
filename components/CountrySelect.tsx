// Searchable multi-select for the inquiry form. Searches only the countries it is given.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Search, X } from "lucide-react";
import Flag from "@/components/Flag";
import type { Country } from "@/lib/api/countries";

type Props = {
  options: Pick<Country, "slug" | "name" | "code">[];
  /** Selected country names */
  selected: string[];
  onToggle: (name: string) => void;
};

export default function CountrySelect({ options, selected, onToggle }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const term = query.trim().toLowerCase();
  const matches = options.filter((o) => o.name.toLowerCase().includes(term));

  // Close when the visitor clicks or tabs somewhere else
  useEffect(() => {
    if (!open) return;
    const closeOutside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  // Every opening starts with the full list
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <div
      ref={box}
      className="relative mt-1"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        trigger.current?.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="relative flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-2 text-left text-sm transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
      >
        <Globe aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <span className={selected.length ? "truncate text-slate-800" : "text-slate-400"}>
          {selected.length ? `${selected.length} selected` : "Select countries"}
        </span>
        <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 rounded-lg border border-slate-200 bg-white shadow-xl">
          <div className="relative border-b border-slate-100 p-2">
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              // Enter picks the first match instead of submitting the whole form
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                if (term && matches[0]) onToggle(matches[0].name);
              }}
              placeholder="Search country…"
              aria-label="Search country"
              autoFocus
              className="w-full rounded-md border border-slate-200 py-1.5 pl-8 pr-2 text-sm text-slate-800 focus:border-brand-500 focus:outline-none"
            />
          </div>
          <ul className="max-h-40 overflow-y-auto p-1">
            {matches.map((o) => {
              const on = selected.includes(o.name);
              return (
                <li key={o.slug}>
                  <button
                    type="button"
                    onClick={() => onToggle(o.name)}
                    aria-pressed={on}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-brand-50 ${
                      on ? "font-semibold text-brand-700" : "text-slate-700"
                    }`}
                  >
                    <Flag code={o.code} name={o.name} className="h-3 w-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{o.name}</span>
                    {on && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
                  </button>
                </li>
              );
            })}
            {matches.length === 0 && <li className="px-2 py-3 text-center text-sm text-slate-500">No country found.</li>}
          </ul>
        </div>
      )}

      {selected.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {selected.map((name) => (
            <button
              type="button"
              key={name}
              onClick={() => onToggle(name)}
              aria-label={`Remove ${name}`}
              className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-700"
            >
              {name} <X aria-hidden="true" className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
