"use client";

import Link from "next/link";
import { Ellipsis, Eye, PhoneCall, CircleCheck } from "lucide-react";
import { toast } from "sonner";
import Dropdown, { menuItemClass } from "@/components/admin/layout/Dropdown";
import { useSetInquiryStatus } from "@/lib/admin/inquiries";
import type { AdminInquiry, InquiryStatus } from "@/lib/api/adminInquiries";

// `up` opens the menu above the button (needed for the last rows, since the table scrolls horizontally).
export default function RowActions({
  inquiry,
  canUpdate,
  up,
}: {
  inquiry: AdminInquiry;
  canUpdate: boolean;
  up?: boolean;
}) {
  const setStatus = useSetInquiryStatus();

  async function mark(status: InquiryStatus) {
    try {
      await setStatus.mutateAsync({ id: inquiry._id, status });
      toast.success(`${inquiry.name} marked as ${status}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not change the status.");
    }
  }

  return (
    <Dropdown
      label={`Actions for ${inquiry.name}`}
      width="w-48"
      up={up}
      buttonClassName="rounded-lg border border-slate-200 px-3 py-1 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      button={<Ellipsis className="h-4 w-4" />}
    >
      <Link href={`/admin/inquiries?id=${inquiry._id}`} className={menuItemClass}>
        <Eye className="h-4 w-4" /> View details
      </Link>
      {canUpdate && inquiry.status !== "Contacted" && (
        <button type="button" onClick={() => mark("Contacted")} className={menuItemClass}>
          <PhoneCall className="h-4 w-4" /> Mark as contacted
        </button>
      )}
      {canUpdate && inquiry.status !== "Closed" && (
        <button type="button" onClick={() => mark("Closed")} className={menuItemClass}>
          <CircleCheck className="h-4 w-4" /> Close inquiry
        </button>
      )}
    </Dropdown>
  );
}
