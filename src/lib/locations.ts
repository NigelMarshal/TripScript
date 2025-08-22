// local dataset for search/autocomplete tested
// Soruce: Simplemaps worldcities csv

export type Location = {
  name: string;
  country: string;
  lat: number;
  lng: number;
  countryCode: string;
};

export const locations: Location[] = [
  {
    name: "Lisbon",
    country: "Portugal",
    lat: 38.7122,
    lng: -9.134,
    countryCode: "PT",
  },
  {
    name: "Aves",
    country: "Portugal",
    lat: 41.3703,
    lng: -8.4101,
    countryCode: "PT",
  },
  {
    name: "Sintra",
    country: "Portugal",
    lat: 38.7974,
    lng: -9.3904,
    countryCode: "PT",
  },
  {
    name: "Vila Nova de Gaia",
    country: "Portugal",
    lat: 41.1333,
    lng: -8.6167,
    countryCode: "PT",
  },
  {
    name: "Porto",
    country: "Portugal",
    lat: 41.1495,
    lng: -8.6108,
    countryCode: "PT",
  },
  {
    name: "Madrid",
    country: "Spain",
    lat: 40.4168,
    lng: -3.7038,
    countryCode: "ES",
  },
  {
    name: "Barcelona",
    country: "Spain",
    lat: 41.3874,
    lng: 2.1686,
    countryCode: "ES",
  },
  {
    name: "Paris",
    country: "France",
    lat: 48.8566,
    lng: 2.3522,
    countryCode: "FR",
  },
  {
    name: "Berlin",
    country: "Germany",
    lat: 52.52,
    lng: 13.405,
    countryCode: "DE",
  },
  {
    name: "Stuttgart",
    country: "Germany",
    lat: 48.7758,
    lng: 9.1829,
    countryCode: "DE",
  },
  {
    name: "Munich",
    country: "Germany",
    lat: 48.1351,
    lng: 11.582,
    countryCode: "DE",
  },
  {
    name: "Hamburg",
    country: "Germany",
    lat: 53.5511,
    lng: 9.9937,
    countryCode: "DE",
  },
  {
    name: "Rome",
    country: "Italy",
    lat: 41.9028,
    lng: 12.4964,
    countryCode: "IT",
  },
  {
    name: "London",
    country: "United Kingdom",
    lat: 51.5072,
    lng: -0.1276,
    countryCode: "GB",
  },
  {
    name: "Birmingham",
    country: "United Kingdom",
    lat: 52.48,
    lng: -1.9025,
    countryCode: "GB",
  },
];
