"use client";

import { useMemo, useState } from "react";
import SearchPanel from "@/components/planner/SearchPanel";
import StopsList from "@/components/planner/StopsList";
import { stopFromPlace, type Stop } from "@/lib/stops";
import type { Place } from "@/lib/places";

export default function PlanClient({ lang }: { lang: string }) {
  const [stops, setStops] = useState<Stop[]>([]);

  // Add stop only if not already present
  function addStopFromPlace(place: Place) {
    const next = stopFromPlace(place);
    setStops((prev) => {
      const exists = prev.find((s) => s.id === next.id);
      return exists ? prev : [...prev, next];
    });
  }

  // Remove stop by id
  function removeStop(id: string) {
    setStops((prev) => prev.filter((s) => s.id !== id));
  }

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
          <h2 className="mb-3 text-lg font-semibold">Stops</h2>
          <StopsList stops={stops} onRemove={removeStop} />
        </section>
      </div>
    </div>
  );
}
