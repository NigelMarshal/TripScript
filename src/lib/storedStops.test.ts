import { beforeEach, expect, test, vi } from "vitest";
import type { Stop } from "@/lib/stops";

const KEY = "tripscript.stops";
const lisbon: Stop = { id: "R:1", name: "Lisbon", lat: 38.7, lng: -9.1 };
const porto: Stop = { id: "R:2", name: "Porto", lat: 41.1, lng: -8.6 };

// A fresh copy of the module, as after a reload of the page
const reload = () => {
  vi.resetModules();
  return import("@/lib/storedStops");
};

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

test("gives the saved stops back after a reload", async () => {
  (await reload()).saveStops([lisbon, porto]);

  expect((await reload()).getStops()).toEqual([lisbon, porto]);
});

test.each([
  ["nothing", null],
  ["broken JSON", "{broken"],
  ["null", "null"],
  ["an object", '{"a":1}'],
  ["other shapes", '[1,null,"x",{"id":"R:1"}]'],
  ["a position as text", '[{"id":"R:1","name":"Lisbon","lat":"38","lng":-9}]'],
  ["an impossible position", '[{"id":"R:1","name":"X","lat":123,"lng":0}]'],
  ["an object as country", '[{"id":"1","name":"X","lat":1,"lng":0,"countryCode":{}}]'],
])("starts empty when the storage holds %s", async (_name, raw) => {
  if (raw !== null) localStorage.setItem(KEY, raw);

  expect((await reload()).getStops()).toEqual([]);
});

test("keeps the good stops when one of them is broken", async () => {
  localStorage.setItem(KEY, JSON.stringify([lisbon, { id: "R:9" }, porto]));

  expect((await reload()).getStops()).toEqual([lisbon, porto]);
});

test("works without a storage, until the reload", async () => {
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw new DOMException("denied", "SecurityError");
    },
    setItem: () => {
      throw new DOMException("full", "QuotaExceededError");
    },
  });
  const { getStops, saveStops } = await reload();

  expect(getStops()).toEqual([]);
  saveStops([lisbon]);
  expect(getStops()).toEqual([lisbon]);
  vi.unstubAllGlobals();
});

test("follows a change made in another tab", async () => {
  const { getStops, subscribeToStops } = await reload();
  const listener = vi.fn();
  const unsubscribe = subscribeToStops(listener);
  expect(getStops()).toEqual([]);

  localStorage.setItem(KEY, JSON.stringify([porto]));
  window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  expect(getStops()).toEqual([porto]);
  expect(listener).toHaveBeenCalledTimes(1);

  unsubscribe();
  window.dispatchEvent(new StorageEvent("storage", { key: KEY }));
  expect(listener).toHaveBeenCalledTimes(1);
});
