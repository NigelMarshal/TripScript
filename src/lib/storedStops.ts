// The stops of the trip, kept in the browser (localStorage) so that a reload does not lose them
import type { Stop } from "@/lib/stops";

const STORAGE_KEY = "tripscript.stops";
const NO_STOPS: Stop[] = [];

let stops = NO_STOPS;
let loaded = false;
const listeners = new Set<() => void>();

const isNumberUpTo = (max: number, value: unknown) =>
  typeof value === "number" && Math.abs(value) <= max;

// The storage can hold anything: an older version of the app, or an edit by hand
function isStop(value: unknown): value is Stop {
  if (typeof value !== "object" || value === null) return false;
  const { id, name, lat, lng, countryCode } = value as Record<string, unknown>;
  return (
    typeof id === "string" &&
    typeof name === "string" &&
    isNumberUpTo(90, lat) &&
    isNumberUpTo(180, lng) &&
    (countryCode === undefined || typeof countryCode === "string")
  );
}

function load() {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    stops = Array.isArray(data) ? data.filter(isStop) : NO_STOPS;
  } catch {
    // Broken JSON, or the browser blocks the storage
    stops = NO_STOPS;
  }
}

export function getStops(): Stop[] {
  if (!loaded) {
    loaded = true;
    load();
  }
  return stops;
}

// The server does not know the stops, and the first render in the browser must match it
export function getServerStops(): Stop[] {
  return NO_STOPS;
}

export function saveStops(next: Stop[]) {
  stops = next;
  loaded = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the trip works on, until a reload
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToStops(listener: () => void) {
  // Another tab changed the stops. The key is null when it cleared the whole storage
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    load();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
