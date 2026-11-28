// Date ranges for the dashboard: whole Bangladesh days as "YYYY-MM-DD", both included
export type RangeKey = "today" | "7d" | "30d" | "month" | "year" | "custom";

export interface DateRange {
  key: RangeKey;
  from: string;
  to: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
// Bangladesh is UTC+6 all year
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

const dhakaDay = (time: number) => new Date(time + DHAKA_OFFSET_MS).toISOString().slice(0, 10);

export const todayInDhaka = () => dhakaDay(Date.now());

export function presetRange(key: Exclude<RangeKey, "custom">): DateRange {
  const to = todayInDhaka();
  const from = {
    today: to,
    "7d": dhakaDay(Date.now() - 6 * DAY_MS),
    "30d": dhakaDay(Date.now() - 29 * DAY_MS),
    month: `${to.slice(0, 7)}-01`,
    year: `${to.slice(0, 4)}-01-01`,
  }[key];
  return { key, from, to };
}

/** "2026-11-29" -> "Nov 29", "2026-11" -> "Nov 26" (month and short year) */
export function chartLabel(date: string, groupBy: "day" | "month") {
  const value = new Date(`${groupBy === "day" ? date : `${date}-01`}T00:00:00Z`);
  return value.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    ...(groupBy === "day" ? { day: "numeric" } : { year: "2-digit" }),
  });
}
