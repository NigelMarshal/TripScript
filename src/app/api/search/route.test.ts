// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { GET } from "./route";

const search = (q: string) =>
  GET(new Request(`http://localhost/api/search?q=${q}&lang=en`));

afterEach(() => vi.unstubAllGlobals());

test.each([503, 429])(
  "says that the search failed when Photon answers %i, and keeps it out of the cache",
  async (status) => {
    vi.stubGlobal("fetch", async () => new Response("", { status }));

    const res = await search("porto");

    expect(await res.json()).toEqual({ places: [], error: "search_failed" });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  }
);

test("lets the CDN keep a good answer for a minute", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ features: [] }));

  const res = await search("porto");

  expect(await res.json()).toEqual({ places: [] });
  expect(res.headers.get("Cache-Control")).toContain("s-maxage=60");
});
