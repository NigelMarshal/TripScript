import { http, HttpResponse } from "msw/http";
import { delay } from "msw/utils/delay";
import { passthrough } from "msw/utils/passthrough";
import { samplePlaces } from "./data/places";

const DEFAULT_LIMIT = 8;

const SUPPORTED_LANGS = new Set(["en", "de", "fr"]);
const toProviderLang = (appLang: string) =>
  SUPPORTED_LANGS.has(appLang.toLowerCase()) ? appLang.toLowerCase() : "en";

export const handlers = [
  // Mute console warning from MSW in mock mode
  http.get("/favicon.ico", () => HttpResponse.text("", { status: 204 })),

  // Regex for all locale routes to passthrough
  http.get(/\/[a-z]{2}\/.*/, () => passthrough()),

  // Mocked search endpoint
  http.get("/api/search", async ({ request }) => {
    const url = new URL(request.url);

    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    if (!q) return HttpResponse.json({ places: [] });

    const limitParam = Number(url.searchParams.get("limit"));
    const limit = Number.isFinite(limitParam)
      ? Math.min(Math.max(limitParam, 1), 50)
      : DEFAULT_LIMIT;

    const requestedLang = url.searchParams.get("lang") || "en";
    const providerLang = toProviderLang(requestedLang);

    // Mimick network latency for "realistic" feel
    await delay(200);

    // Case-insensitive startsWith for both names
    const matches = samplePlaces.filter((p) => {
      const query = q.toLowerCase();
      return (
        p.name.toLowerCase().startsWith(query) ||
        p.displayName.toLowerCase().startsWith(query)
      );
    });

    // Return same data as provider with custom header to show it's mocked with count
    return HttpResponse.json(
      { places: matches.slice(0, limit) },
      {
        headers: {
          "x-msw": `true; lang=${providerLang}; count=${matches.length}`,
        },
      }
    );
  }),
];
