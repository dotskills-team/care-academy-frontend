// Public continent data for server components (managed in the admin panel under
// Countries > Manage continents). Errors are thrown like the other public fetchers.
import { liveFetch } from "./serverBase";
import type { ApiEnvelope } from "./types";

export interface Continent {
  _id: string;
  name: string;
  /** Stored on countries (`Country.continent`) and used in /destinations?continent=<slug> */
  slug: string;
  emoji: string;
  order: number;
}

export async function getContinents(): Promise<Continent[]> {
  const res = await liveFetch("/continent");
  if (!res.ok) throw new Error(`Failed to load continents (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<Continent[]>;
  return json.data;
}
