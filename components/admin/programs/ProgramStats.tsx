"use client";

import { BookOpen, CircleCheck, FileText, GraduationCap, Layers, TriangleAlert } from "lucide-react";
import StatTile, { type StatCardData } from "@/components/admin/ui/StatTile";
import { useProgramStats } from "@/lib/admin/programs";

export default function ProgramStats() {
  const { data, isPending, isError } = useProgramStats();
  // Stats are a nice-to-have: if they fail (e.g. no permission) the list still works.
  if (isError) return null;

  const s = data;
  const cards: StatCardData[] = [
    { label: "Total Entries", hint: "Levels and categories", value: s?.total ?? 0, icon: Layers, tone: "indigo" },
    { label: "Published", hint: "Visible on the website", value: s?.published ?? 0, icon: CircleCheck, tone: "emerald" },
    { label: "Drafts", hint: "Hidden from visitors", value: s?.draft ?? 0, icon: FileText, tone: "sky" },
    { label: "Study Levels", hint: "By Level section", value: s?.levels ?? 0, icon: GraduationCap, tone: "violet" },
    { label: "Categories", hint: "By Subject section", value: s?.subjectCategories ?? 0, icon: BookOpen, tone: "sky" },
    { label: "Missing Details", hint: "Note, subjects or icon", value: s?.missingDetails ?? 0, icon: TriangleAlert, tone: "amber" },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-6" aria-label="Program statistics">
      {cards.map((c) => (
        <StatTile key={c.label} card={c} total={s?.total ?? 0} loading={isPending} />
      ))}
    </section>
  );
}
