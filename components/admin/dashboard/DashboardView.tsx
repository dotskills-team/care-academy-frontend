"use client";

import { useState } from "react";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import PageHeader from "./PageHeader";
import DateRangeTabs from "./DateRangeTabs";
import StatCard from "./StatCard";
import InquiryTrendChart from "./InquiryTrendChart";
import StatusDonut from "./StatusDonut";
import QuickActions from "./QuickActions";
import RecentInquiries from "./RecentInquiries";
import SideLists from "./SideLists";
import { chartLabel, presetRange, type DateRange } from "@/lib/admin/dateRange";
import { useInquiryDashboard } from "@/lib/admin/inquiries";
import { formatDateTime } from "@/lib/admin/inquiryFormat";
import { useCurrentUser } from "@/lib/auth/hooks";
import type { InquiryCounts, InquiryDashboard } from "@/lib/api/adminInquiries";
import type { DashboardOverview, DashboardStat } from "@/lib/admin/types";

const noticeClass =
  "flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300";

const CARDS: (Pick<DashboardStat, "label" | "icon" | "tone"> & { key: keyof InquiryCounts })[] = [
  { key: "total", label: "Total Inquiries", icon: "Users", tone: "violet" },
  { key: "new", label: "New Inquiries", icon: "UserPlus", tone: "sky" },
  { key: "contacted", label: "Contacted Inquiries", icon: "Phone", tone: "amber" },
  { key: "closed", label: "Closed Inquiries", icon: "CircleCheck", tone: "emerald" },
];

function percentChange(now: number, before: number) {
  if (before === 0) return now === 0 ? 0 : null;
  return ((now - before) / before) * 100;
}

const inquiryStats = (data: InquiryDashboard): DashboardStat[] =>
  CARDS.map((card) => ({
    ...card,
    value: data.totals[card.key],
    change: percentChange(data.totals[card.key], data.previous[card.key]),
  }));

/** The inquiry figures come from the API. `overview` holds the parts that are still sample data. */
export default function DashboardView({ overview }: { overview: DashboardOverview }) {
  const { data: me } = useCurrentUser();
  const isSuperAdmin = !!me && me.role.isSystem && me.role.name === "SUPER_ADMIN";
  const can = (p: string) => isSuperAdmin || !!me?.role.permissions.includes(p);
  const canRead = can("inquiry:read");

  const [range, setRange] = useState<DateRange>(() => presetRange("7d"));
  const inquiries = useInquiryDashboard(range.from, range.to, canRead);
  const data = canRead ? inquiries.data : undefined;

  return (
    <div className="space-y-5">
      <PageHeader
        lastUpdated={data ? formatDateTime(new Date(inquiries.dataUpdatedAt).toISOString()) : "—"}
      />
      {canRead && <DateRangeTabs value={range} onChange={setRange} />}

      {canRead && !data && (
        <div className={noticeClass}>
          {inquiries.isError ? (
            <>
              <TriangleAlert className="h-8 w-8 text-amber-500" />
              <p>{inquiries.error.message}</p>
              <button
                type="button"
                onClick={() => inquiries.refetch()}
                className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Try again
              </button>
            </>
          ) : (
            <span role="status" aria-label="Loading inquiry figures">
              <LoaderCircle className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
            </span>
          )}
        </div>
      )}

      <section className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-4 ${inquiries.isPlaceholderData ? "opacity-60" : ""}`}>
        {data &&
          inquiryStats(data).map(({ key, ...stat }) => (
            <StatCard key={key} {...stat} changeLabel="vs. previous period" />
          ))}
        {overview.stats.map(({ key, ...stat }) => (
          <StatCard key={key} {...stat} />
        ))}
      </section>

      <section className={`grid gap-5 ${data ? "xl:grid-cols-[1.5fr_1fr_0.8fr]" : ""}`}>
        {data && (
          <>
            <InquiryTrendChart
              points={data.trend.map((p) => ({ label: chartLabel(p.date, data.groupBy), value: p.value }))}
            />
            <StatusDonut
              total={data.totals.total}
              items={[
                { label: "New", value: data.totals.new, color: "#8b5cf6" },
                { label: "Contacted", value: data.totals.contacted, color: "#60a5fa" },
                { label: "Closed", value: data.totals.closed, color: "#fbbf24" },
              ]}
            />
          </>
        )}
        <QuickActions actions={overview.quickActions} />
      </section>

      <section className={`grid gap-5 ${data ? "xl:grid-cols-[1.6fr_1fr]" : ""}`}>
        {data && (
          // min-w-0 lets the wide table scroll inside its column
          <div className="min-w-0">
            <RecentInquiries rows={data.recent} canUpdate={can("inquiry:update")} />
          </div>
        )}
        <SideLists
          contentUpdates={overview.contentUpdates}
          deadlines={overview.deadlines}
          activity={overview.activity}
        />
      </section>
    </div>
  );
}
