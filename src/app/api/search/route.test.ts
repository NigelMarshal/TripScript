// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { GET } from "./route";
import { MAX_QUERY_LENGTH } from "@/lib/places";

const search = (q: string) =>
  GET(new Request(`http://localhost/api/search?q=${q}&lang=en`));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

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

test("does not pass a very long text on to Photon", async () => {
  const photon = vi.fn(async () => Response.json({ features: [] }));
  vi.stubGlobal("fetch", photon);

  expect((await search("a".repeat(MAX_QUERY_LENGTH))).status).toBe(200);
  expect(photon).toHaveBeenCalledTimes(1);

  expect((await search("a".repeat(MAX_QUERY_LENGTH + 1))).status).toBe(400);
  expect(photon).toHaveBeenCalledTimes(1);
});

test("gives up when Photon does not answer in time", async () => {
  // The time limit has passed already
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    init.signal?.throwIfAborted();
    return Response.json({ features: [] });
  });

  expect(await (await search("porto")).json()).toEqual({
    places: [],
    error: "search_failed",
  });
});
