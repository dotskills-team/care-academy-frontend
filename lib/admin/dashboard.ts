"use client";

import { useQuery } from "@tanstack/react-query";
import { adminDashboardApi } from "@/lib/api/adminDashboard";
import type { QuickAction } from "./types";

export const useDashboardOverview = () =>
  useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: ({ signal }) => adminDashboardApi.overview(signal),
    // Content pages do not refresh this query, so ask again whenever the dashboard opens
    refetchOnMount: "always",
    refetchInterval: 60_000,
  });

/** Each shortcut is shown only to roles that have its permission. */
export const quickActions: (QuickAction & { permission: string })[] = [
  { label: "Add University", icon: "Landmark", href: "/admin/universities", permission: "university:create" },
  { label: "Add Country", icon: "Globe", href: "/admin/countries", permission: "country:create" },
  { label: "Add Program", icon: "Layers", href: "/admin/programs", permission: "program:create" },
  { label: "Manage Inquiries", icon: "Users", href: "/admin/inquiries", permission: "inquiry:read" },
  { label: "Upload Media", icon: "ImagePlus", href: "/admin/media", permission: "media:create" },
  { label: "Create Article", icon: "FilePlus", href: "/admin/articles", permission: "article:create" },
];
