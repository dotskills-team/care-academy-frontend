"use client";

import { CircleCheck, Inbox, PhoneCall, UserCheck, UserPlus, UserX } from "lucide-react";
import StatTile, { type StatCardData } from "@/components/admin/ui/StatTile";
import { useInquiryStats } from "@/lib/admin/inquiries";

export default function InquiryStats() {
  const { data, isPending, isError } = useInquiryStats();
  // Stats are a nice-to-have: if they fail (e.g. no permission) the list still works.
  if (isError) return null;

  const s = data;
  const cards: StatCardData[] = [
    { label: "Total Inquiries", hint: "All time", value: s?.total ?? 0, icon: Inbox, tone: "indigo" },
    { label: "New", hint: "Waiting for contact", value: s?.new ?? 0, icon: UserPlus, tone: "violet" },
    { label: "Contacted", hint: "In progress", value: s?.contacted ?? 0, icon: PhoneCall, tone: "sky" },
    { label: "Closed", hint: "Finished", value: s?.closed ?? 0, icon: CircleCheck, tone: "emerald" },
    { label: "Unassigned", hint: "Open, no counsellor", value: s?.unassigned ?? 0, icon: UserX, tone: "amber" },
    { label: "Assigned to Me", hint: "Still open", value: s?.mine ?? 0, icon: UserCheck, tone: "rose" },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-6" aria-label="Inquiry statistics">
      {cards.map((c) => (
        <StatTile key={c.label} card={c} total={s?.total ?? 0} loading={isPending} />
      ))}
    </section>
  );
}
