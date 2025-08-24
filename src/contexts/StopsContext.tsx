"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Stop } from "@/lib/stops";
import type { Place } from "@/lib/places";
import { stopFromPlace } from "@/lib/stops";

type StopsCtx = {
  stops: Stop[];
  addStopFromPlace: (p: Place) => void;
  removeStop: (id: string) => void;
};

const Ctx = createContext<StopsCtx | null>(null);

export function StopsProvider({ children }: { children: ReactNode }) {
  const [stops, setStops] = useState<Stop[]>([]);

  // Add stop only if not already present
  const addStopFromPlace = (place: Place) => {
    const next = stopFromPlace(place);
    setStops((prev) => {
      const exists = prev.find((s) => s.id === next.id);
      return exists ? prev : [...prev, next];
    });
  };
  // Remove stop by id
  const removeStop = (id: string) => {
    setStops((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <Ctx.Provider value={{ stops, addStopFromPlace, removeStop }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStops() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStops must be used within <StopsProvider>");
  return ctx;
}
