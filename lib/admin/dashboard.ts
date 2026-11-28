import type { DashboardOverview, DashboardStat, Tone } from "./types";
// FAKE DATA for the parts of the dashboard that have no API yet. Inquiry figures are real:
// components/admin/dashboard/DashboardView.tsx loads them from GET /inquiry/dashboard.
// Keep the shape of getDashboardOverview() stable: when more of the API exists, replace the
// values with fetched ones and nothing else changes.

const stat = (
  key: string,
  label: string,
  value: number,
  change: number,
  icon: string,
  tone: Tone,
): DashboardStat => ({ key, label, value, change, icon, tone });

export async function getDashboardOverview(): Promise<DashboardOverview> {
  return {
    stats: [
      stat("universities", "Published Universities", 385, 4.3, "Landmark", "violet"),
      stat("countries", "Active Countries", 28, 0, "Globe", "sky"),
      stat("programs", "Published Programs", 1462, 7.9, "Layers", "rose"),
      stat("articles", "Published Articles", 124, 9.7, "FileText", "indigo"),
    ],
    quickActions: [
      { label: "Add University", icon: "Landmark", href: "/admin/universities" },
      { label: "Add Country", icon: "Globe", href: "/admin/countries" },
      { label: "Add Program", icon: "Layers", href: "/admin/programs" },
      { label: "Manage Inquiries", icon: "Users", href: "/admin/inquiries" },
      { label: "Upload Media", icon: "ImagePlus", href: "/admin/media" },
      { label: "Create Article", icon: "FilePlus", href: "/admin/articles" },
    ],
    contentUpdates: [
      { text: "University of Toronto updated", time: "Jan 22, 2025, 09:48 AM" },
      { text: "Canada country page updated", time: "Jan 21, 2025, 04:20 PM" },
      { text: "New article published: “Study in the UK in 2025”", time: "Jan 21, 2025, 11:35 AM" },
    ],
    deadlines: [
      { text: "Fall 2025 – Canada", time: "Mar 31, 2025", color: "bg-emerald-500" },
      { text: "Sep 2025 – UK", time: "Apr 30, 2025", color: "bg-amber-400" },
      { text: "Jul 2025 – Australia", time: "May 15, 2025", color: "bg-rose-500" },
    ],
    activity: [
      { text: "User “Nusrat Jahan” updated an inquiry (ID: #IQ-1248)", time: "Jan 22, 2025, 10:12 AM" },
      { text: "New university “Monash University” added", time: "Jan 22, 2025, 09:56 PM" },
      { text: "Article “Top Scholarships for International Students” published", time: "Jan 21, 2025, 03:28 PM" },
    ],
  };
}
