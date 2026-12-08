// Public leadership messages for server components. Unlike lib/api/client.ts this sends no
// cookies. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch, resolveImage } from "./serverBase";
import type { ApiEnvelope } from "./types";

export interface LeaderMessage {
  _id: string;
  designation: string;
  /** May be "" */
  name: string;
  /** Plain text; a blank line starts a new paragraph */
  message: string;
  /** The person's photo, or "" */
  image: string;
  order: number;
  updatedAt: string;
}

/** Published messages, already in display order. */
export async function getLeaderMessages(): Promise<LeaderMessage[]> {
  const res = await liveFetch("/leader-message");
  if (!res.ok) throw new Error(`Failed to load the messages (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<LeaderMessage[]>;
  return json.data.map((m) => ({ ...m, image: resolveImage(m.image) }));
}
