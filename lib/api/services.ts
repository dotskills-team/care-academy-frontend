// Public service data for server components. Unlike lib/api/client.ts this sends no
// cookies. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch } from "./serverBase";
import type { ApiEnvelope } from "./types";

/** Same list as the server's SERVICE_PROVIDERS */
export type ServiceProvider = "CARE" | "Partner";

export interface Service {
  _id: string;
  title: string;
  description: string;
  deliveredBy: ServiceProvider;
  /** An emoji, used on the /services page */
  icon: string;
  /** A lucide-react icon name, used on the home page */
  homeIcon: string;
  order: number;
  /** Shown on the home page */
  isFeatured: boolean;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const SERVICES_TAG = "services";

/** Published services, already in display order. */
export async function getServices(): Promise<Service[]> {
  const res = await liveFetch("/service");
  if (!res.ok) throw new Error(`Failed to load services (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<Service[]>;
  return json.data;
}
