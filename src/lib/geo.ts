import type { Stop } from "@/lib/stops";

// Convert degrees to radians
export function toRad(value: number): number {
  return (value * Math.PI) / 180;
}

//SO Reference: https://stackoverflow.com/a/14561433

// Haversine formula to calculate the distance between two points on the Earth's surface
export function haversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export type RouteSegment = {
  from: Stop;
  to: Stop;
  km: number;
  // Polyline path represented as two points: [from, to] */
  path: [number, number][];
  key: string;
};

// Build route segments connecting each consecutive pair of stops
export function buildSegments(stops: Stop[]): RouteSegment[] {
  const segments: RouteSegment[] = [];
  if (stops.length < 2) return segments;

  for (let i = 0; i < stops.length - 1; i++) {
    const from = stops[i];
    const to = stops[i + 1];
    const km = haversine(from.lat, from.lng, to.lat, to.lng);
    segments.push({
      from,
      to,
      km,
      path: [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ],
      key: `${from.id}->${to.id}`,
    });
  }
  return segments;
}
