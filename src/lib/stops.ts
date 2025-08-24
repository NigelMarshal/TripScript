import type { Place } from "@/lib/places";

export type Stop = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  countryCode?: string;
};

// Format a Place into a Stop
// Uses provider id if available otherwise create a fallback id
export function stopFromPlace(p: Place): Stop {
  // Prefer provider id; fall back stays stable for the same coord/name
  const fallback = `${p.name}:${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
  const id = p.id || fallback;
  return {
    id,
    name: p.name,
    lat: p.lat,
    lng: p.lng,
    countryCode: p.countryCode,
  };
}
