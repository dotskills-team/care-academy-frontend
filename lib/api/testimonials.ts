// Public testimonial data for server components. Unlike lib/api/client.ts this sends no
// cookies. Errors are thrown and shown by app/(public)/error.tsx.
import { liveFetch, resolveImage } from "./serverBase";
import type { ApiEnvelope } from "./types";

export interface Testimonial {
  _id: string;
  name: string;
  /** What and where they study */
  course: string;
  quote: string;
  /** The student's photo, or "" */
  image: string;
  order: number;
  updatedAt: string;
}

// The API sends this tag to /api/revalidate after a change (only matters if caching returns)
export const TESTIMONIALS_TAG = "testimonials";

/** Published testimonials, already in display order. */
export async function getTestimonials(): Promise<Testimonial[]> {
  const res = await liveFetch("/testimonial");
  if (!res.ok) throw new Error(`Failed to load testimonials (${res.status})`);
  const json = (await res.json()) as ApiEnvelope<Testimonial[]>;
  return json.data.map((t) => ({ ...t, image: resolveImage(t.image) }));
}
