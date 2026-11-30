// Public team data for server components. Unlike lib/api/client.ts this sends no
// cookies. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch, resolveImage } from "./serverBase";
import type { ApiEnvelope } from "./types";

export interface TeamMember {
  _id: string;
  name: string;
  /** Job title, not an access role */
  role: string;
  /** The member's photo, or "" */
  image: string;
  order: number;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const TEAM_TAG = "team";

/** Published team members, already in display order. */
export async function getTeamMembers(): Promise<TeamMember[]> {
  const res = await liveFetch("/team-member");
  if (!res.ok) throw new Error(`Failed to load the team (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<TeamMember[]>;
  return json.data.map((m) => ({ ...m, image: resolveImage(m.image) }));
}
