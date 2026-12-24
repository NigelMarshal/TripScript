import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import PlanClient from "./PlanClient";
import { StopsProvider } from "@/contexts/StopsContext";
import type { Place } from "@/lib/places";
import { saveStops } from "@/lib/storedStops";
import messages from "@/messages/en.json";
import frMessages from "@/messages/fr.json";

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
const sydney: Place = {
  id: "R:5750005",
  name: "Sydney",
  displayName: "Sydney, AU",
  lat: -33.8698,
  lng: 151.2083,
  countryCode: "AU",
};

// Stands in for /api/search
const searchApi = vi.fn<
  (input: string, init?: RequestInit) => Promise<Response>
>(async (input) => {
  const q = new URL(input).searchParams.get("q") ?? "";
  const places = [lisbon, porto].filter((p) =>
    p.name.toLowerCase().startsWith(q)
  );
  return Response.json({ places });
});

const renderPlan = (locale: "en" | "fr" = "en") =>
  render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "fr" ? frMessages : messages}
    >
      <StopsProvider>
        <PlanClient lang={locale} />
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
  searchApi.mockReset(); // back to the answers above
  vi.stubGlobal("fetch", searchApi);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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

test("announces a failure, without saying that there are no matches", async () => {
  searchApi.mockRejectedValueOnce(new TypeError("offline"));
  renderPlan();

  type("porto");

  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toBe("Network issue — try again.");
  expect(screen.queryByText("No matches")).toBeNull();
});

test("announces how many places were found", async () => {
  renderPlan("fr");

  type("porto");

  await screen.findByRole("button", { name: "Porto, PT" });
  expect(screen.getByRole("status").textContent).toBe("1 résultat");
});

test("keeps showing that it searches when an older search is cancelled", async () => {
  // Never answers, only stops when it is cancelled
  searchApi.mockImplementation(
    (_input, init) =>
      new Promise((_resolve, reject) =>
        init?.signal?.addEventListener("abort", () =>
          reject(new DOMException("cancelled", "AbortError"))
        )
      )
  );
  renderPlan();

  type("por");
  await screen.findByRole("button", { name: "Search…" });
  type("porto");
  await vi.waitFor(() => expect(searchApi).toHaveBeenCalledTimes(2));
  await new Promise((resolve) => setTimeout(resolve, 20));

  expect(screen.getByRole("button", { name: "Search…" })).toBeDefined();
});

test("shows the stops that were saved before", () => {
  saveStops([lisbon, porto]);
  renderPlan();

  expect(screen.getByRole("button", { name: "Remove Lisbon" })).toBeDefined();
  expect(screen.getAllByText("275 km")).toHaveLength(2);
});

test("writes numbers the way of the page language, not of the browser", () => {
  vi.spyOn(Number.prototype, "toLocaleString").mockReturnValue("18.177");
  saveStops([lisbon, sydney]);

  renderPlan("en");
  expect(screen.getAllByText("18,177 km")).toHaveLength(2);
  cleanup();

  renderPlan("fr");
  expect(screen.getAllByText(/^18\s177 km$/)).toHaveLength(2);
});
