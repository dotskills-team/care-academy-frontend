// Public scholarship data for server components. Unlike lib/api/client.ts this sends no
// cookies. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch } from "./serverBase";
import type { ApiEnvelope } from "./types";

export interface Scholarship {
  _id: string;
  name: string;
  country: { _id: string; name: string; slug: string };
  levels: string[];
  /** Free text, e.g. "Up to 100% tuition" */
  amount: string;
  /** Who awards it, or "" */
  provider: string;
  /** "YYYY-MM-DD", or "" when there is no fixed deadline */
  deadline: string;
  /** The official http(s) page, or "" */
  link: string;
  order: number;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const SCHOLARSHIPS_TAG = "scholarships";

/** Published scholarships whose deadline has not passed, already in display order. */
export async function getScholarships(): Promise<Scholarship[]> {
  const res = await liveFetch("/scholarship");
  if (!res.ok) throw new Error(`Failed to load scholarships (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<Scholarship[]>;
  return json.data;
}
