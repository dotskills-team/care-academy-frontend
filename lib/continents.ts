import type { Continent } from "@/lib/api/continents";

/** A continent that has at least one of the given countries, with how many. */
export interface ContinentCount {
  slug: string;
  name: string;
  emoji: string;
  count: number;
}

/** Continents in their admin order, leaving out those with no countries. */
export function continentsWithCountries(
  continents: Continent[],
  countries: { continent?: string }[],
): ContinentCount[] {
  return continents
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      emoji: c.emoji,
      count: countries.filter((x) => x.continent === c.slug).length,
    }))
    .filter((c) => c.count > 0);
}
