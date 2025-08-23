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
    opts?: { limit?: number; lang: string; lat?: number; lon?: number }
  ): Promise<Place[]>;
}
