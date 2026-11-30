import Link from "next/link";
import Icon from "@/components/Icon";
import type { TimedItem } from "@/lib/admin/types";

function ListCard({
  title,
  icon,
  items,
  empty,
  viewAll,
  dot = "bg-emerald-500",
}: {
  title: string;
  icon: string;
  items: TimedItem[];
  /** Shown when there are no items */
  empty: string;
  /** Left out when there is no page that lists these */
  viewAll?: string;
  dot?: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
          <Icon name={icon} className="h-4 w-4 text-brand-600 dark:text-brand-400" /> {title}
        </h2>
        {viewAll && (
          <Link href={viewAll} className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
            View All →
          </Link>
        )}
      </header>
      {items.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{empty}</p>
      ) : (
        <ul className="space-y-2.5 text-xs">
          {items.map((i) => (
            <li key={i.id} className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${i.color ?? dot}`} />
              {i.href ? (
                <Link href={i.href} className="min-w-0 flex-1 break-words text-slate-800 hover:underline dark:text-slate-200">
                  {i.text}
                </Link>
              ) : (
                <span className="min-w-0 flex-1 break-words text-slate-800 dark:text-slate-200">{i.text}</span>
              )}
              <span className="shrink-0 text-right text-slate-500 dark:text-slate-400">{i.time}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function SideLists({
  contentUpdates,
  deadlines,
  activity,
  intakesHref,
}: {
  contentUpdates: TimedItem[];
  deadlines: TimedItem[];
  activity: TimedItem[];
  /** For roles that may open the intake calendar */
  intakesHref?: string;
}) {
  return (
    <div className="space-y-4">
      <ListCard title="Recent Content Updates" icon="FileText" items={contentUpdates} empty="No content to show." />
      <ListCard
        title="Upcoming Intake Deadlines"
        icon="Layers"
        items={deadlines}
        empty="No published intake has a deadline ahead."
        viewAll={intakesHref}
      />
      <ListCard title="Recent System Activity" icon="Activity" items={activity} empty="Nothing to show yet." dot="bg-brand-500" />
    </div>
  );
}
