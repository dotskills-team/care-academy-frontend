// Public partner data for server components. Unlike lib/api/client.ts this sends no
// cookies. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch, resolveImage } from "./serverBase";
import type { ApiEnvelope } from "./types";

export interface Partner {
  _id: string;
  name: string;
  /** The logo, or "" */
  image: string;
  /** An http(s) address, or "" */
  website: string;
  order: number;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const PARTNERS_TAG = "partners";

/** Published partners, already in display order. */
export async function getPartners(): Promise<Partner[]> {
  const res = await liveFetch("/partner");
  if (!res.ok) throw new Error(`Failed to load partners (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<Partner[]>;
  return json.data.map((p) => ({ ...p, image: resolveImage(p.image) }));
}
