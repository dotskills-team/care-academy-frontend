"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import type { Campaign } from "@/lib/api/campaigns";

// When the popup was last shown in this browser, whichever campaign it was
const SEEN_KEY = "care-campaign-seen-at";

/** Closes by itself after the campaign's set time. */
export default function CampaignPopup({ campaign }: { campaign: Campaign }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => setOpen(false);
  const duration = campaign.autoCloseSeconds * 1000;
  const repeatAfter = campaign.repeatAfterMinutes * 60 * 1000;
  const external = /^https?:/i.test(campaign.buttonLink);

  useEffect(() => {
    // localStorage is shared by all tabs and outlives the browser being closed. Storage can
    // be blocked; the popup then shows on every full load.
    try {
      const seenAt = Number(localStorage.getItem(SEEN_KEY));
      if (Date.now() - seenAt < repeatAfter) return;
      localStorage.setItem(SEEN_KEY, String(Date.now()));
    } catch {}
    setOpen(true);
  }, [repeatAfter]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const timer = setTimeout(() => setOpen(false), duration);
    return () => clearTimeout(timer);
  }, [open, duration]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="campaign-title"
      // Escape
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // The content fills the dialog, so a click on the dialog itself is on the backdrop
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md animate-fade overflow-y-auto rounded-3xl bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-brand-900/70 backdrop:backdrop-blur-sm"
    >
      {/* Without a picture, a shorter navy header */}
      <div className={`relative bg-brand-800 ${campaign.image ? "h-48 sm:h-56" : "h-24"}`}>
        {campaign.image && <Image src={campaign.image} alt="" fill priority sizes="448px" className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand-900/30 to-transparent" />
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brand-900 shadow-md transition hover:rotate-90 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        >
          <X aria-hidden className="h-4 w-4" />
        </button>
        {campaign.badge && (
          <span className="absolute bottom-4 left-6 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-900">
            {campaign.badge}
          </span>
        )}
      </div>

      <div className="break-words px-6 pb-6 pt-5 text-center">
        <h2 id="campaign-title" className="text-2xl font-bold tracking-tight text-slate-900">
          {campaign.title}
        </h2>
        {campaign.text && <p className="mt-2 text-sm leading-relaxed text-slate-600">{campaign.text}</p>}
        <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
          {campaign.highlights.map((h) => (
            <li key={h} className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <CheckCircle2 aria-hidden className="h-4 w-4 text-accent-500" />
              {h}
            </li>
          ))}
        </ul>
        <Link
          href={campaign.buttonLink}
          onClick={close}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="btn-accent group mt-5 w-full py-3.5 text-base"
        >
          {campaign.buttonLabel}
          <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
        <button type="button" onClick={close} className="mt-3 text-xs font-medium text-slate-500 hover:text-brand-700 hover:underline">
          Maybe later
        </button>
      </div>

      {/* Time left before the popup closes */}
      <div aria-hidden className="h-1.5 bg-slate-100">
        <div className="h-full origin-left bg-accent-500" style={{ animation: `shrink ${duration}ms linear forwards` }} />
      </div>
    </dialog>
  );
}
