// BFF for search. validate params, call provider, set cache and return results
import { NextResponse } from "next/server";
import { MAX_QUERY_LENGTH } from "@/lib/places";
import { photonProvider } from "@/lib/providers/photon";
import { defaultLocale } from "@/i18n/config";

// Lower latency, cheaper and can set cache headers
export const runtime = "edge";

// ENV Dial: default limit (fallback to 8 if env is absent)
const DEFAULT_LIMIT = Number(process.env.SEARCH_LIMIT_DEFAULT ?? 8);

// Photon supports only English, German and French languages. If app locale isn't one of them then fallback to "en"
const SUPPORTED_LANGS = new Set(["en", "de", "fr"]);
const toProviderLang = (appLang: string) =>
  SUPPORTED_LANGS.has(appLang.toLowerCase()) ? appLang.toLowerCase() : "en";

// EX: GET /api/search?q=porto&lang=pt
export async function GET(req: Request) {
  const url = new URL(req.url);
  // If query is empty then return with stable empty shape
  const query = (url.searchParams.get("q") ?? "").trim();
  if (!query) return NextResponse.json({ places: [] });
  // The input stops at this length too, so only a hand made request gets here
  if (query.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      { places: [], error: "query_too_long" },
      { status: 400 }
    );
  }
  // Fallback to defaultLocale if lang is missing or not supported by Photon
  const requestedLang = url.searchParams.get("lang") || defaultLocale;
  const lang = toProviderLang(requestedLang);

  try {
    const places = await photonProvider.search(query, {
      limit: DEFAULT_LIMIT,
      lang,
    });

    return NextResponse.json(
      { places },
      {
        headers: {
          // Cache for 60s in CDN, if expired then revalidate immediately
          "Cache-Control": "public, max-age=0, s-maxage=60",
        },
      }
    );
  } catch {
    // Return empty array as fallback on any error, and never cache a failure
    return NextResponse.json(
      { places: [], error: "search_failed" },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
