// Public program data for server components. Unlike lib/api/client.ts this sends no
// cookies. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch } from "./serverBase";
import type { ApiEnvelope } from "./types";

/** The two sections of the /programs page. Same list as the server's PROGRAM_KINDS. */
export type ProgramKind = "level" | "subject";

export interface Program {
  _id: string;
  kind: ProgramKind;
  name: string;
  /** Study levels only */
  description: string;
  /** Study levels only */
  subjects: string[];
  /** Subject categories only: an emoji */
  icon: string;
  order: number;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const PROGRAMS_TAG = "programs";

/** Published study levels and subject categories, already in display order. */
export async function getPrograms(): Promise<Program[]> {
  const res = await liveFetch("/program");
  if (!res.ok) throw new Error(`Failed to load programs (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<Program[]>;
  return json.data;
}
