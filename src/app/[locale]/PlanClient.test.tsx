import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import PlanClient from "./PlanClient";
import { StopsProvider } from "@/contexts/StopsContext";
import type { Place } from "@/lib/places";
import { saveStops } from "@/lib/storedStops";
import messages from "@/messages/en.json";

// Leaflet needs a real browser
vi.mock("@/components/planner/MapView", () => ({ default: () => null }));

const lisbon: Place = {
  id: "R:5400890",
  name: "Lisbon",
  displayName: "Lisbon, PT",
  lat: 38.7078,
  lng: -9.1366,
  countryCode: "PT",
};
const porto: Place = {
  id: "R:3459013",
  name: "Porto",
  displayName: "Porto, PT",
  lat: 41.1495,
  lng: -8.6108,
  countryCode: "PT",
};

// Stands in for /api/search
const searchApi = vi.fn(async (input: string) => {
  const q = new URL(input).searchParams.get("q") ?? "";
  const places = [lisbon, porto].filter((p) =>
    p.name.toLowerCase().startsWith(q)
  );
  return Response.json({ places });
});

const renderPlan = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <StopsProvider>
        <PlanClient lang="en" />
      </StopsProvider>
    </NextIntlClientProvider>
  );
const type = (value: string) =>
  fireEvent.change(screen.getByRole("textbox"), { target: { value } });
const add = async (query: string, displayName: string) => {
  type(query);
  fireEvent.click(await screen.findByRole("button", { name: displayName }));
};

beforeEach(() => {
  saveStops([]);
  searchApi.mockClear();
  vi.stubGlobal("fetch", searchApi);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("searches, adds two stops, shows the distance and removes one", async () => {
  renderPlan();

  await add("lisbon", "Lisbon, PT");
  await add("porto", "Porto, PT");
  expect(screen.getAllByText("275 km")).toHaveLength(2); // total and segment

  fireEvent.click(screen.getByRole("button", { name: "Remove Lisbon" }));
  expect(screen.queryByRole("button", { name: "Remove Lisbon" })).toBeNull();
  expect(screen.getByRole("button", { name: "Remove Porto" })).toBeDefined();
  expect(screen.queryByText("275 km")).toBeNull();
});

test("does not offer a place that is already a stop", async () => {
  renderPlan();

  await add("lisbon", "Lisbon, PT");
  type("lisbon");

  await screen.findByText("All results are already in your stops.");
  expect(screen.queryByRole("button", { name: "Lisbon, PT" })).toBeNull();
});

test("searches again with the same text after a failure", async () => {
  searchApi.mockImplementationOnce(async () =>
    Response.json({ places: [], error: "search_failed" })
  );
  renderPlan();

  type("porto");
  await screen.findByText("Search failed — please retry.");
  fireEvent.click(screen.getByRole("button", { name: "Search" }));

  await screen.findByRole("button", { name: "Porto, PT" });
  expect(screen.queryByText("Search failed — please retry.")).toBeNull();
});

test("shows the stops that were saved before", () => {
  saveStops([lisbon, porto]);
  renderPlan();

  expect(screen.getByRole("button", { name: "Remove Lisbon" })).toBeDefined();
  expect(screen.getAllByText("275 km")).toHaveLength(2);
});
