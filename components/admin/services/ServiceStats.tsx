"use client";

import { BriefcaseBusiness, CircleCheck, FileText, Handshake, House, ShieldCheck } from "lucide-react";
import StatTile, { type StatCardData } from "@/components/admin/ui/StatTile";
import { useServiceStats } from "@/lib/admin/services";

export default function ServiceStats() {
  const { data, isPending, isError } = useServiceStats();
  // Stats are a nice-to-have: if they fail (e.g. no permission) the list still works.
  if (isError) return null;

  const s = data;
  const cards: StatCardData[] = [
    { label: "Total Services", hint: "All entries", value: s?.total ?? 0, icon: BriefcaseBusiness, tone: "indigo" },
    { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
    { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
    { label: "CARE-delivered", hint: "CARE badge", value: s?.care ?? 0, icon: ShieldCheck, tone: "violet" },
    { label: "Partner-delivered", hint: "Partner badge", value: s?.partner ?? 0, icon: Handshake, tone: "amber" },
    { label: "On Home Page", hint: "Published and featured", value: s?.featured ?? 0, icon: House, tone: "rose" },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-6" aria-label="Service statistics">
      {cards.map((c) => (
        <StatTile key={c.label} card={c} total={s?.total ?? 0} loading={isPending} />
      ))}
    </section>
  );
}
