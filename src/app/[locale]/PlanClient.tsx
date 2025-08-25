"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import SearchPanel from "@/components/planner/SearchPanel";
import StopsList from "@/components/planner/StopsList";
import MapView from "@/components/planner/MapView";
import RouteSummary from "@/components/planner/RouteSummary";
import { useStops } from "@/contexts/StopsContext";

export default function PlanClient({ lang }: { lang: string }) {
  const t = useTranslations();
  const { stops, addStopFromPlace, removeStop } = useStops();

  // Prevent users from adding the same stop twice
  // Only rebuild if stops change
  const excludeIds = useMemo(() => new Set(stops.map((s) => s.id)), [stops]);

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <div className="space-y-6">
        <SearchPanel
          lang={lang}
          onSelect={addStopFromPlace}
          excludeIds={excludeIds}
        />

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-3 text-lg font-semibold">{t("Stops.title")}</h2>
          <StopsList stops={stops} onRemove={removeStop} />
        </section>
      </div>

      <div className="space-y-6">
        <RouteSummary stops={stops} />
        <MapView stops={stops} />
      </div>
    </div>
  );
}
