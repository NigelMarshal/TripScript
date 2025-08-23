import { http, HttpResponse, delay } from "msw";
import { samplePlaces } from "./data/places";

const DEFAULT_LIMIT = Number(process.env.SEARCH_LIMIT_DEFAULT ?? 8);

const SUPPORTED_LANGS = new Set(["en", "de", "fr"]);
const toProviderLang = (appLang: string) =>
  SUPPORTED_LANGS.has(appLang.toLowerCase()) ? appLang.toLowerCase() : "en";

export const handlers = [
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

    const matches = samplePlaces.filter((p) => {
      const name = p.name.toLowerCase();
      const disp = p.displayName.toLowerCase();
      return name.includes(q) || disp.includes(q);
    });

    // Return same data as provider with custom header to show it's mocked
    return HttpResponse.json(
      { places: matches.slice(0, limit) },
      { headers: { "x-msw": `true; lang=${providerLang}` } }
    );
  }),
];
