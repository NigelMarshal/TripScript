"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Tooltip,
  useMap,
} from "react-leaflet";
import type { Stop } from "@/lib/stops";
import { buildSegments } from "@/lib/geo";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { useFormatter, useTranslations } from "next-intl";

// Fix default marker icons not showing in Leaflet
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x.src,
  iconUrl: markerIcon.src,
  shadowUrl: markerShadow.src,
});

// Functional component to fit map view to given points/coordinates
function FitToStops({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 1) {
      // If only one point, center and zoom in
      map.setView(points[0], 10);
    } else if (points.length > 1) {
      // If multiple points, fit bounds with padding
      map.fitBounds(points, { padding: [24, 24] });
    }
    // If no points, do nothing (keep default view)
  }, [points, map]);

  return null;
}

export default function MapViewInner({ stops }: { stops: Stop[] }) {
  const t = useTranslations("Map");
  const format = useFormatter();
  // Memoize points array to avoid unnecessary re-renders
  const points = useMemo<[number, number][]>(
    // Create array of [lat, lng] pairs
    () => stops.map((s) => [s.lat, s.lng]),
    [stops]
  );
  // Create route segments between stops and memoize to avoid re calculation
  const segments = useMemo(() => buildSegments(stops), [stops]);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 px-5 py-3">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
      </div>

      {/* Fixed-height map container keeps layout stable, "isolate" keeps Leaflet's layers below the header */}
      <div className="isolate h-80">
        <MapContainer
          center={points[0] ?? [38.736946, -9.142685]} // default Lisbon
          zoom={5}
          className="h-full"
          scrollWheelZoom
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          <FitToStops points={points} />

          {/* Markers for each stop with tooltip */}
          {stops.map((s, i) => (
            <Marker key={s.id} position={[s.lat, s.lng]}>
              <Tooltip>{`${i + 1}. ${s.name}`}</Tooltip>
            </Marker>
          ))}

          {/* Show route with tooltip showing distance */}
          {segments.map((seg) => (
            <Polyline key={seg.key} positions={seg.path}>
              <Tooltip sticky>{`${format.number(
                Math.round(seg.km)
              )} km`}</Tooltip>
            </Polyline>
          ))}
        </MapContainer>
      </div>
    </section>
  );
}
