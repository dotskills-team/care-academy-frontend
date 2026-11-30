"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import Dropdown from "./Dropdown";
import { useNewInquiries } from "@/lib/admin/inquiries";
import { formatDateTime } from "@/lib/admin/inquiryFormat";
import { useCurrentUser } from "@/lib/auth/hooks";

// The bell lists the latest inquiries that nobody has picked up (status New). "Read" is
// kept in this browser only: the time of the newest one at "Mark all read".
export default function NotificationsMenu() {
  const { data: me } = useCurrentUser();
  const canRead =
    !!me &&
    ((me.role.isSystem && me.role.name === "SUPER_ADMIN") || me.role.permissions.includes("inquiry:read"));
  const inquiries = useNewInquiries(canRead);
  const items = canRead ? inquiries.data?.inquiries ?? [] : [];
  const total = canRead ? inquiries.data?.meta.total ?? 0 : 0;

  const storageKey = me ? `care-admin-notifications-seen:${me._id}` : "";
  const [seen, setSeen] = useState("");
  // Read after mounting: there is no localStorage while the server renders
  useEffect(() => {
    if (!storageKey) return;
    try {
      setSeen(localStorage.getItem(storageKey) ?? "");
    } catch {
      // Storage can be blocked; everything then shows as unread
    }
  }, [storageKey]);

  // ISO times compare correctly as strings
  const unread = items.filter((n) => n.createdAt > seen).length;

  function markAllRead() {
    const newest = items[0]?.createdAt;
    if (!newest) return;
    setSeen(newest);
    try {
      localStorage.setItem(storageKey, newest);
    } catch {
      // Still read until the page is reloaded
    }
  }

  return (
    <Dropdown
      label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
      width="w-80 max-sm:!fixed max-sm:!inset-x-3 max-sm:!top-14 max-sm:!mt-1 max-sm:!w-auto"
      closeOnClick={false}
      buttonClassName="relative grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
      button={
        <>
          <Bell className="h-5 w-5" />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />}
        </>
      }
    >
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">Notifications</span>
        <button
          type="button"
          onClick={markAllRead}
          disabled={!unread}
          className="text-xs font-semibold text-brand-600 hover:underline disabled:opacity-40 dark:text-brand-400"
        >
          Mark all read
        </button>
      </div>
      {items.length === 0 ? (
        <p className="px-3 py-4 text-center text-sm text-slate-500 dark:text-slate-400">
          {canRead && inquiries.isError
            ? "Could not load notifications."
            : canRead && inquiries.isPending
              ? "Loading…"
              : "No new inquiries."}
        </p>
      ) : (
        <>
          <ul className="max-h-72 overflow-y-auto">
            {items.map((n) => (
              <li key={n._id}>
                <Link
                  href={`/admin/inquiries?id=${n._id}`}
                  className="flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.createdAt > seen ? "bg-brand-500" : "bg-transparent"}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-slate-800 dark:text-slate-200">
                      New inquiry from {n.name}
                      {n.countries.length > 0 && ` (${n.countries.join(", ")})`}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{formatDateTime(n.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/admin/inquiries"
            className="block px-3 py-2 text-center text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            {total} waiting to be contacted · View inquiries
          </Link>
        </>
      )}
    </Dropdown>
  );
}
