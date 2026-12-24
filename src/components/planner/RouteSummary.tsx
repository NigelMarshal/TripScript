"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { Stop } from "@/lib/stops";
import { buildSegments } from "@/lib/geo";

export default function RouteSummary({ stops }: { stops: Stop[] }) {
  const t = useTranslations("Summary");
  const format = useFormatter();

  if (stops.length < 2) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <p className="mt-3 text-sm text-slate-400">{t("need_two")}</p>
      </section>
    );
  }
  // Build route segments and calculate total distance
  const segments = buildSegments(stops);
  const totalKm = Math.round(segments.reduce((sum, s) => sum + s.km, 0));

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="border-b border-slate-800 px-5 py-3">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
      </div>

      <div className="px-5 py-4">
        <div className="mb-3 flex flex-col gap-1">
          <div className="text-3xl font-semibold">
            {format.number(totalKm)} km
          </div>
          <div className="text-sm text-slate-400">{t("hint")}</div>
        </div>

        <ol className="space-y-2 text-sm">
          {segments.map((s, i) => (
            <li
              key={s.key}
              className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950/40 px-3 py-2"
            >
              <span className="text-slate-200 wrap-anywhere">
                {i + 1}. {s.from.name} → {s.to.name}
              </span>
              <span className="flex-none font-medium">
                {format.number(Math.round(s.km))} km
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
