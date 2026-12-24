// Translate Photon GeoJSON results to Place shape
import type { Place, PlacesProvider } from "@/lib/places";

type Feature = {
  geometry?: { coordinates?: [number, number] }; // [lon, lat]
  properties?: {
    osm_type?: "N" | "W" | "R"; // node, way, relation
    osm_id?: number | string;
    name?: string;
    countrycode?: string; // e.g. "pt"
    city?: string;
    state?: string;
    county?: string;
  };
};
type PhotonResponse = { features?: Feature[] };

// Photon supports only English, German and French languages. If app locale isn't one of them then fallback to "en"
const SUPPORTED_LANGS = new Set(["en", "de", "fr"]);
export const toProviderLang = (appLang: string) =>
  SUPPORTED_LANGS.has(appLang.toLowerCase()) ? appLang.toLowerCase() : "en";

// How long a search may wait for Photon
const TIMEOUT_MS = 5000;

function formatDisplayName(
  name: string,
  countryCode?: string,
  locality?: string
) {
  // Skip empty parts, e.g:  "Dubai, AE" or "Porto, PT, Porto"
  return [name, countryCode, locality].filter(Boolean).join(", ");
}

function mapFeatureToPlace(feature: Feature): Place | null {
  // Format feature data received from Photon into Place
  const coordinates = feature.geometry?.coordinates;
  const props = feature.properties;
  if (!coordinates || !props) return null;

  const [lon, lat] = coordinates;
  if (typeof lat !== "number" || typeof lon !== "number") return null;

  const name = props.name?.trim();
  if (!name) return null;

  const countryCode = props.countrycode
    ? props.countrycode.toUpperCase()
    : undefined;

  const locality = props.city || props.state || props.county;
  const displayName = formatDisplayName(name, countryCode, locality);

  // Handle edge case where osm_type or id may be missing
  const id =
    props.osm_type && props.osm_id
      ? `${props.osm_type}:${String(props.osm_id)}`
      : `${name}:${lat},${lon}`;

  return { id, name, displayName, lat, lng: lon, countryCode };
}

export const photonProvider: PlacesProvider = {
  async search(query, { limit = 8, lang }) {
    // Build query string and set limited range for Photon compliance
    const params = new URLSearchParams({
      q: query,
      limit: String(Math.max(1, Math.min(50, limit))),
    });
    if (lang) params.set("lang", lang);

    const res = await fetch(`https://photon.komoot.io/api/?${params}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // Not an empty result: the caller has to know that the search failed
    if (!res.ok) throw new Error(`Photon answered ${res.status}`);

    const data = (await res.json()) as PhotonResponse;

    // Ensure we always have a data array
    const features = data.features ?? [];

    // Transform GeoJSON features to Place[]
    const places = features.map(mapFeatureToPlace);

    // Filter out any null results from mapping and ensure correct typing
    const validPlaces: Place[] = places.filter(
      (place): place is Place => place !== null
    );

    return validPlaces;
  },
};
