import type { Location } from "@/lib/locations";

export const MAX_RESULTS = 8;

export function filterLocations(q: string, data: Location[]): Location[] {
  const query = q.trim().toLowerCase();
  if (!query) {
    return [];
  }
  return data
    .filter((loc) => loc.name.toLowerCase().includes(query))
    .slice(0, MAX_RESULTS);
}
