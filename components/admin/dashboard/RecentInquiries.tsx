import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Panel from "./Panel";
import RowActions from "./RowActions";
import StatusBadge from "./StatusBadge";
import { destinationOf, formatDate, initialsOf, interestOf } from "@/lib/admin/inquiryFormat";
import type { AdminInquiry } from "@/lib/api/adminInquiries";

export default function RecentInquiries({ rows, canUpdate }: { rows: AdminInquiry[]; canUpdate: boolean }) {
  return (
    <Panel
      title="Recent Inquiries"
      subtitle="Latest student inquiries from your platform"
      icon="Users"
      action={
        <Link
          href="/admin/inquiries"
          className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          View All Inquiries <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">No inquiries yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              <tr className="border-b border-slate-100 dark:border-slate-800">
                {["Student Name", "Destination", "Program", "Assigned Counsellor", "Status", "Date", "Action"].map((h) => (
                  <th key={h} className="pb-3 pr-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((r, idx) => (
                <tr key={r._id}>
                  <td className="py-3 pr-3">
                    <span className="flex items-center gap-2.5 font-medium text-slate-800 dark:text-slate-100">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {initialsOf(r.name)}
                      </span>
                      {r.name}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">{destinationOf(r)}</td>
                  <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">{interestOf(r)}</td>
                  <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">{r.assignedTo?.name ?? "—"}</td>
                  <td className="py-3 pr-3"><StatusBadge status={r.status} /></td>
                  <td className="whitespace-nowrap py-3 pr-3 text-slate-600 dark:text-slate-400">{formatDate(r.createdAt)}</td>
                  <td className="py-3">
                    <RowActions inquiry={r} canUpdate={canUpdate} up={idx >= 2} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
