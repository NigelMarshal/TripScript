"use client";

import { useTranslations } from "next-intl";
import type { Stop } from "@/lib/stops";

export default function StopsList({
  stops,
  onRemove,
}: {
  stops: Stop[];
  onRemove: (id: string) => void;
}) {
  const t = useTranslations("StopsList");

  if (stops.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/40 p-6 text-center">
        <p className="font-medium">{t("emptyTitle")}</p>
        <p className="text-sm text-slate-400">{t("emptyHint")}</p>
      </div>
    );
  }

  return (
    <ol className="space-y-2">
      {stops.map((s, i) => (
        <li
          key={s.id}
          className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950/40 px-3 py-2"
        >
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 flex-none place-items-center rounded bg-slate-800 text-xs">
              {i + 1}
            </span>
            <div>
              <div className="font-medium wrap-anywhere">{s.name}</div>
              <div className="text-xs text-slate-400">
                {s.countryCode ? `${s.countryCode} · ` : ""}
                {s.lat.toFixed(4)}, {s.lng.toFixed(4)}
              </div>
            </div>
          </div>
          <button
            className="rounded border border-slate-700 px-2 py-1 text-sm hover:bg-slate-800"
            onClick={() => onRemove(s.id)}
            aria-label={t("removeAria", { name: s.name })}
          >
            {t("remove")}
          </button>
        </li>
      ))}
    </ol>
  );
}
