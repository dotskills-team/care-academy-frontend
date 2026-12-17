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
import { quickActions, useDashboardOverview } from "@/lib/admin/dashboard";
import { chartLabel, presetRange, type DateRange } from "@/lib/admin/dateRange";
import { useInquiryDashboard } from "@/lib/admin/inquiries";
import { formatDateTime } from "@/lib/admin/inquiryFormat";
import { useCurrentUser } from "@/lib/auth/hooks";
import type { DashboardOverview, StatResource } from "@/lib/api/adminDashboard";
import type { InquiryCounts, InquiryDashboard } from "@/lib/api/adminInquiries";
import type { IntakeStatus } from "@/lib/api/resources";
import type { DashboardStat, TimedItem } from "@/lib/admin/types";
import { formatDay } from "@/lib/formatDay";

const noticeClass =
  "flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300";

const CARDS: (Pick<DashboardStat, "label" | "icon" | "tone"> & { key: keyof InquiryCounts })[] = [
  { key: "total", label: "Total Inquiries", icon: "Users", tone: "violet" },
  { key: "new", label: "New Inquiries", icon: "UserPlus", tone: "sky" },
  { key: "contacted", label: "Contacted Inquiries", icon: "Phone", tone: "amber" },
  { key: "closed", label: "Closed Inquiries", icon: "CircleCheck", tone: "emerald" },
];

const CONTENT_CARDS: Record<StatResource, Pick<DashboardStat, "label" | "icon" | "tone">> = {
  university: { label: "Published Universities", icon: "Landmark", tone: "violet" },
  country: { label: "Published Countries", icon: "Globe", tone: "sky" },
  program: { label: "Published Programs", icon: "Layers", tone: "rose" },
  article: { label: "Published Articles", icon: "FileText", tone: "indigo" },
};

// Where each kind of content is managed
const CONTENT_PAGES: Record<string, string> = {
  country: "/admin/countries",
  university: "/admin/universities",
  program: "/admin/programs",
  scholarship: "/admin/scholarships",
  service: "/admin/services",
  article: "/admin/articles",
  faq: "/admin/faqs",
  download: "/admin/downloads",
  intakeEvent: "/admin/intakes",
  testimonial: "/admin/testimonials",
  teamMember: "/admin/team",
  partner: "/admin/partners",
  campaign: "/admin/campaigns",
};

const ACTIVITY_PAGES: Record<DashboardOverview["activity"][number]["kind"], string> = {
  login: "/admin/users",
  inquiry: "/admin/inquiries",
  note: "/admin/inquiries",
  upload: "/admin/media",
};

const DEADLINE_DOTS: Record<IntakeStatus, string> = {
  Open: "bg-emerald-500",
  "Closing soon": "bg-amber-400",
  Upcoming: "bg-brand-500",
  Closed: "bg-slate-400",
};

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

const contentStats = (data: DashboardOverview): DashboardStat[] =>
  data.stats.map((s) => ({
    ...CONTENT_CARDS[s.resource],
    key: s.resource,
    value: s.published,
    // No history of what was published when, so there is no percent change to show
    change: null,
    note: s.addedThisWeek ? `${s.addedThisWeek} added in the last 7 days` : "None added in the last 7 days",
  }));

const contentUpdateItems = (data: DashboardOverview): TimedItem[] =>
  data.contentUpdates.map((u) => ({
    id: u.id,
    text: `${u.type} “${u.name}” ${u.action}`,
    time: formatDateTime(u.at),
    href: CONTENT_PAGES[u.resource],
  }));

const deadlineItems = (data: DashboardOverview): TimedItem[] =>
  data.deadlines.map((d) => ({
    id: d.id,
    text: d.countries.length ? `${d.title} – ${d.countries.join(", ")}` : d.title,
    time: formatDay(d.deadline),
    color: DEADLINE_DOTS[d.status],
  }));

const activityItems = (data: DashboardOverview): TimedItem[] =>
  data.activity.map((a) => ({
    id: a.id,
    text: a.text,
    time: formatDateTime(a.at),
    href: ACTIVITY_PAGES[a.kind],
  }));

// Loading or failed, for one of the two requests
function Notice({ error, label, onRetry }: { error: Error | null; label: string; onRetry: () => void }) {
  return (
    <div className={noticeClass}>
      {error ? (
        <>
          <TriangleAlert className="h-8 w-8 text-amber-500" />
          <p>{error.message}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Try again
          </button>
        </>
      ) : (
        <span role="status" aria-label={label}>
          <LoaderCircle className="h-7 w-7 animate-spin text-brand-600 dark:text-brand-400" />
        </span>
      )}
    </div>
  );
}

export default function DashboardView() {
  const { data: me } = useCurrentUser();
  const isSuperAdmin = !!me && me.role.isSystem && me.role.name === "SUPER_ADMIN";
  const can = (p: string) => isSuperAdmin || !!me?.role.permissions.includes(p);
  const canRead = can("inquiry:read");

  const [range, setRange] = useState<DateRange>(() => presetRange("7d"));
  const inquiries = useInquiryDashboard(range.from, range.to, canRead);
  const data = canRead ? inquiries.data : undefined;
  const overview = useDashboardOverview();
  const content = overview.data;

  const updatedAt = Math.max(data ? inquiries.dataUpdatedAt : 0, overview.dataUpdatedAt);
  const actions = quickActions.filter((a) => can(a.permission));
  const cards = [
    ...(data ? inquiryStats(data) : []),
    ...(content ? contentStats(content) : []),
  ];

  return (
    <div className="space-y-5">
      <PageHeader lastUpdated={updatedAt ? formatDateTime(new Date(updatedAt).toISOString()) : "—"} />
      {canRead && <DateRangeTabs value={range} onChange={setRange} />}

      {canRead && !data && (
        <Notice
          error={inquiries.isError ? inquiries.error : null}
          label="Loading inquiry figures"
          onRetry={() => inquiries.refetch()}
        />
      )}
      {!content && (
        <Notice
          error={overview.isError ? overview.error : null}
          label="Loading content figures"
          onRetry={() => overview.refetch()}
        />
      )}

      {cards.length > 0 && (
        <section className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-4 ${inquiries.isPlaceholderData ? "opacity-60" : ""}`}>
          {cards.map(({ key, ...stat }) => (
            <StatCard key={key} {...stat} changeLabel="vs. previous period" />
          ))}
        </section>
      )}

      {(data || actions.length > 0) && (
        <section className={`grid gap-5 ${data ? "xl:grid-cols-[1.5fr_1fr_0.8fr]" : ""}`}>
          {data && (
            <>
              <InquiryTrendChart
                points={data.trend.map((p) => ({ label: chartLabel(p.date, data.groupBy), value: p.value }))}
              />
              <StatusDonut
                total={data.totals.total}
                items={[
                  { label: "New", value: data.totals.new, color: "#2a6fd0" },
                  { label: "Contacted", value: data.totals.contacted, color: "#E5A912" },
                  { label: "Closed", value: data.totals.closed, color: "#10b981" },
                ]}
              />
            </>
          )}
          {actions.length > 0 && <QuickActions actions={actions} />}
        </section>
      )}

      <section className={`grid gap-5 ${data ? "xl:grid-cols-[1.6fr_1fr]" : ""}`}>
        {data && (
          // min-w-0 lets the wide table scroll inside its column
          <div className="min-w-0">
            <RecentInquiries rows={data.recent} canUpdate={can("inquiry:update")} />
          </div>
        )}
        {content && (
          <SideLists
            contentUpdates={contentUpdateItems(content)}
            deadlines={deadlineItems(content)}
            activity={activityItems(content)}
            intakesHref={can("intakeEvent:read") ? "/admin/intakes" : undefined}
          />
        )}
      </section>
    </div>
  );
}
