"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, X } from "lucide-react";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import { adminNav } from "@/lib/admin/nav";
import { useLogout } from "@/lib/auth/hooks";

export default function Sidebar({
  open,
  hidden,
  animate,
  onClose,
}: {
  open: boolean;
  hidden: boolean;
  animate: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const logout = useLogout();

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0b1437] dark:text-slate-300 ${
          animate ? "transition-transform duration-200" : ""
        } ${open ? "translate-x-0" : "-translate-x-full"} ${hidden ? "lg:-translate-x-full" : "lg:translate-x-0"}`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-5">
          <Link href="/admin/dashboard" className="min-w-0 flex-1 rounded-lg dark:bg-white dark:px-2.5 dark:py-1.5">
            <Logo className="h-auto w-full" priority />
          </Link>
          <button onClick={onClose} className="lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Still scrolls; only the scrollbar is hidden */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {adminNav.map((group) => (
            <div key={group.heading}>
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {group.heading}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                          active
                            ? "bg-brand-600 text-white"
                            : "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/5 dark:hover:text-white"
                        }`}
                      >
                        <Icon name={item.icon} className="h-[18px] w-[18px]" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <button onClick={logout} className="m-3 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-white/5">
          <LogOut className="h-[18px] w-[18px]" /> Logout
        </button>
      </aside>
    </>
  );
}
