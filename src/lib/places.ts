// Single source of truth for Place shape and provider interface

export type Place = {
  id: string; // Stable id
  name: string; // Short label: example -> "Lisbon"
  displayName: string; // Presentational label: example -> "Lisbon, PT"
  lat: number;
  lng: number; // Use lon as lng
  countryCode?: string;
};

// Translate photon API results to our Place shape
export interface PlacesProvider {
  search(
    query: string,
    opts: { limit?: number; lang: string }
  ): Promise<Place[]>;
}

// Longest search text, for the input and for the search route
export const MAX_QUERY_LENGTH = 200;
