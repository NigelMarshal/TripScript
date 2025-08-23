// BFF for search. Parse params, apply policy, call provider, set cache and return results
import { NextResponse } from "next/server";
import { photonProvider } from "@/lib/providers/photon";
import { defaultLocale } from "@/i18n/config";

// Lower latency, cheaper and can set cache headers
export const runtime = "edge";

// ENV dials for search
const DEFAULT_LIMIT = Number(process.env.SEARCH_LIMIT_DEFAULT ?? 8); // default number of results
const MAX_LIMIT = Number(process.env.SEARCH_LIMIT_MAX ?? 20); // hard cap (prevent accidental vendor abuse)
const S_MAXAGE = Number(process.env.SEARCH_S_MAXAGE ?? 60); // How long CDN keeps a fresh copy
const STALE_WHILE = Number(process.env.SEARCH_STALE_WHILE_REVALIDATE ?? 120); // server stale responses while revalidating

// Photon supports only these languages. If app locale isn't one of them then fallback to "en"
const SUPPORTED_LANGS = new Set(["en", "de", "fr"]);
const toProviderLang = (appLang: string) =>
  SUPPORTED_LANGS.has(appLang.toLowerCase()) ? appLang.toLowerCase() : "en";

// Handle GET /api/search?q=...&limit=...&lang=...&lat=...&lon=...
export async function GET(req: Request) {
  const url = new URL(req.url);

  // Check if query is valid/present
  const q = (url.searchParams.get("q") ?? "").trim();
  if (!q) {
    return NextResponse.json({ places: [] });
  }

  // Set limit within our allowed range
  let limit = Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT);
  // Ensure limit is a reasonable number within our range
  limit = Math.min(
    Math.max(Number.isFinite(limit) ? limit : DEFAULT_LIMIT, 1),
    MAX_LIMIT
  );

  // Check requested lang or default to app default
  const requestedLang = url.searchParams.get("lang") || defaultLocale;
  const providerLang = toProviderLang(requestedLang);

  // If lat/lon are provided then pass to photon for closer results
  const latParam = url.searchParams.get("lat");
  const lonParam = url.searchParams.get("lon");
  const lat = latParam !== null ? Number(latParam) : undefined;
  const lon = lonParam !== null ? Number(lonParam) : undefined;

  try {
    // Call provider with sanitized params
    const places = await photonProvider.search(q, {
      limit,
      lang: providerLang,
      lat,
      lon,
    });

    // Return the search results and set cache headers for CDN and browser caching
    return NextResponse.json(
      { places },
      {
        headers: {
          "Cache-Control": `public, max-age=0, s-maxage=${S_MAXAGE}, stale-while-revalidate=${STALE_WHILE}`,
        },
      }
    );
  } catch {
    // Return empty array as fallback on any error
    return NextResponse.json({ places: [], error: "search_failed" });
  }
}
