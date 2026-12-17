// Public campaign data for server components. Unlike lib/api/client.ts this sends no cookies.
import { liveFetch, resolveImage } from "./serverBase";
import type { ApiEnvelope } from "./types";

export interface Campaign {
  _id: string;
  title: string;
  /** "" when not set, like text and image */
  badge: string;
  text: string;
  image: string;
  highlights: string[];
  buttonLabel: string;
  /** A path on this site ("/...") or an http(s) address */
  buttonLink: string;
  autoCloseSeconds: number;
  /** Before the same browser sees the popup again; 0 shows it on every load */
  repeatAfterMinutes: number;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const CAMPAIGNS_TAG = "campaigns";

/** The campaign to show as a popup now, or null. */
export async function getActiveCampaign(): Promise<Campaign | null> {
  const res = await liveFetch("/campaign");
  if (!res.ok) throw new Error(`Failed to load the campaign (${res.status})`);
  const { data } = (await res.json()) as ApiEnvelope<Campaign | null>;
  return data ? { ...data, image: resolveImage(data.image) } : null;
}
