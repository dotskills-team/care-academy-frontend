// Shapes used by the admin dashboard. Inquiry data has its own types in
// lib/api/adminInquiries.ts.

export type Tone = "violet" | "sky" | "amber" | "emerald" | "rose" | "indigo";

export type InquiryStatus = "New" | "Contacted" | "Closed";

export interface DashboardStat {
  key: string;
  label: string;
  value: number;
  /** A short line under the value */
  note?: string;
  /** Percent change vs. the previous period; 0 renders as flat, null hides it. */
  change: number | null;
  /** lucide-react icon name, resolved by components/Icon. */
  icon: string;
  tone: Tone;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface StatusSlice {
  label: string;
  value: number;
  color: string;
}

export interface QuickAction {
  label: string;
  icon: string;
  href: string;
}

/** A line in the dashboard side lists. `color` is a Tailwind bg-* class for the dot. */
export interface TimedItem {
  id: string;
  text: string;
  time: string;
  href?: string;
  color?: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
}

export interface NavGroup {
  heading: string;
  items: (NavItem & { icon: string })[];
}
