"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type { Stop } from "@/lib/stops";

function EmptyMapState() {
  const t = useTranslations("Map");

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 px-5 py-3">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
      </div>
      <div className="flex h-80 items-center justify-center">
        <div className="text-center">
          <p className="font-medium">{t("empty_title")}</p>
          <p className="mt-1 text-sm text-slate-400">{t("empty_hint")}</p>
        </div>
      </div>
    </section>
  );
}

// Dynamically import the Leaflet map so it's never evaluated during SSR
// This avoids "window is not defined" and the "map container reused" errors
const MapInner = dynamic(() => import("./MapViewInner"), {
  ssr: false,
  // Fallback to keep layout stable
  loading: () => <EmptyMapState />,
});

export default function MapView({ stops }: { stops: Stop[] }) {
  if (stops.length === 0) return <EmptyMapState />;
  return <MapInner stops={stops} />;
}
