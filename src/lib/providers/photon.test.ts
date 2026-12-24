import { afterEach, expect, test, vi } from "vitest";
import { photonProvider } from "@/lib/providers/photon";

const answerWith = (features: unknown[]) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ features }))
  );
const search = () => photonProvider.search("porto", { lang: "en" });

afterEach(() => vi.unstubAllGlobals());

test("maps a Photon feature to a place", async () => {
  answerWith([
    {
      geometry: { coordinates: [-8.6108, 41.1495] },
      properties: {
        osm_type: "R",
        osm_id: 3459013,
        name: " Porto ",
        countrycode: "pt",
        county: "Grande Porto",
      },
    },
  ]);

  expect(await search()).toEqual([
    {
      id: "R:3459013",
      name: "Porto",
      displayName: "Porto, PT, Grande Porto",
      lat: 41.1495,
      lng: -8.6108,
      countryCode: "PT",
    },
  ]);
});

test("builds an id from name and position when Photon sends none", async () => {
  answerWith([
    { geometry: { coordinates: [-8.6, 41.1] }, properties: { name: "Porto" } },
  ]);

  expect((await search())[0].id).toBe("Porto:41.1,-8.6");
});

test("skips features without a name or a position", async () => {
  answerWith([
    { geometry: { coordinates: [-8.6, 41.1] }, properties: {} },
    { geometry: { coordinates: [-8.6, 41.1] }, properties: { name: "  " } },
    { properties: { name: "Porto" } },
  ]);

  expect(await search()).toEqual([]);
});
