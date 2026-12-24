import { expect, test } from "vitest";
import { buildSegments, haversine } from "@/lib/geo";
import type { Stop } from "@/lib/stops";

const lisbon: Stop = { id: "R:1", name: "Lisbon", lat: 38.7078, lng: -9.1366 };
const porto: Stop = { id: "R:2", name: "Porto", lat: 41.1495, lng: -8.6108 };
const madrid: Stop = { id: "R:3", name: "Madrid", lat: 40.4167, lng: -3.7036 };

test("measures the straight line between two cities", () => {
  const km = haversine(lisbon.lat, lisbon.lng, porto.lat, porto.lng);
  expect(km).toBeGreaterThan(274);
  expect(km).toBeLessThan(276);
});

test("measures the short way across the date line", () => {
  // Two degrees along the equator, not 358
  expect(haversine(0, 179, 0, -179)).toBeCloseTo(222.4, 1);
});

test("connects each stop with the next one, in order", () => {
  const segments = buildSegments([lisbon, porto, madrid]);
  expect(segments.map((s) => `${s.from.name}-${s.to.name}`)).toEqual([
    "Lisbon-Porto",
    "Porto-Madrid",
  ]);
  expect(segments[0].path).toEqual([
    [38.7078, -9.1366],
    [41.1495, -8.6108],
  ]);
});

test("has no segment for fewer than two stops", () => {
  expect(buildSegments([])).toEqual([]);
  expect(buildSegments([lisbon])).toEqual([]);
});
