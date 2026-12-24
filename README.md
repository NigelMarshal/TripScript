# TripScript

TripScript is a modern trip planner that helps you create, visualize and summarize road trips. It supports multiple languages such as English and French (Can be extended to German as Photon supports that as well), interactive maps and distance summaries.

## 🚀 Features

- **Search** for places using the Photon API with debounced queries  
- **Stops list** with coordinates and easy clicky removal, kept in the browser (`localStorage`) so a reload does not lose it
- **Interactive map** using Leaflet + React Leaflet
- **Route summary** showing direct distances between stops using standard haversine calc
- **Internationalization (i18n)** with English and French translations through `next-intl` and extendable `src/messages/*.json` 
- **Mock mode** with MSW for local development and testing (includes working off a dummy list of places mimicking the real GeoJSON format)

## 🛠️ Tech Stack

- [Next.js 16 (App Router)](https://nextjs.org/)  
- [React 19](https://react.dev/)  
- [TypeScript](https://www.typescriptlang.org/)  
- [Tailwind CSS](https://tailwindcss.com/)  
- [Leaflet](https://leafletjs.com/) + [React Leaflet](https://react-leaflet.js.org/)  
- [next-intl](https://next-intl.dev/) for translations  
- [MSW](https://mswjs.io/) for API mocking in development  

## 🌍 Internationalization

I used `next-intl` to support **English (`en`)** and **French (`fr`)** following their guidelines

- `src/messages/en.json` and `src/messages/fr.json` contain translations  
- `src/i18n/routing.ts` defines supported locales  
- `src/i18n/request.ts` loads translations dynamically per request  
- `proxy.ts` ensures locale aware routing  
- Each page under `/[locale]` uses translations through `useTranslations`  

Example:

```tsx
"use client";
import { useTranslations } from "next-intl";

export default function SearchPanel() {
  const t = useTranslations("SearchPanel");
  return <h2>{t("title")}</h2>;
}
```

URLs include locale prefixes:  
- `/en/plan`  
- `/fr/plan`

## 🤖 Core Components

### SearchPanel
- Debounced input for searching places
- Fetches results from `/api/search` which is the BFF
- Displays translated error messages and placeholders

### StopsList
- Shows all added stops with destination data
- Translated empty state

### MapView
- Uses Leaflet to display stops and routes
- Shows a placeholder when no stops are added
- Handles Leaflet's quirks when it clashes with how SSR is handled

### RouteSummary
- Displays total direct distance between stops
- Uses translations for labels and hints

## ⚙️ Development

You need Node 22.13+ or 24+

### Install dependencies
```sh
npm install
```

### Run in dev mode
```sh
npm run dev
```

Then open http://localhost:3000 (redirects to `/en/plan`)

### Run with mocks enabled
```sh
npm run dev:mock
```

This enables MSW (Mock Service Worker) to intercept API requests for testing

### Check a change
```sh
npm test
npm run lint
npm run build
```

## 📂 Project Structure

```
src/
├── app/                  # Next.js App Router
│   ├── [locale]/         # Locale specific routes (en and fr)
│   │   ├── layout.tsx    # Per locale layout with <html lang>, header and translations
│   │   ├── page.tsx      # Redirects to the plan page
│   │   ├── plan/         # Trip planning page
│   │   └── PlanClient.tsx# Client only logic for planning
│   ├── api/              # API routes (Photon search proxy & BFF)
│   ├── layout.tsx        # Root layout (stops provider & global styles)
│   ├── not-found.tsx     # 404 page
│   ├── globals.css       # Tailwind styles
│   └── MockBadge.tsx     # Badge shown when MSW mock mode is on (headers include mock info as well)
├── components/           # Reusable UI
│   ├── common/           # Header and language switcher
│   └── planner/          # SearchPanel, StopsList, MapView and RouteSummary
├── contexts/             # React context (StopsProvider as we use the data across as well to persist across locale changes)
├── i18n/                 # i18n config, routing and request
├── lib/                  # Utilities (geo calculations, stored stops and Photon provider)
├── messages/             # Translation files (en.json, fr.json)
├── proxy.ts              # Locale detection and redirection
└── mocks/                # MSW setup (browser, handlers and test data)
```
