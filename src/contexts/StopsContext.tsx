"use client";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Stop } from "@/lib/stops";
import type { Place } from "@/lib/places";
import { stopFromPlace } from "@/lib/stops";
import {
  getServerStops,
  getStops,
  saveStops,
  subscribeToStops,
} from "@/lib/storedStops";

type StopsCtx = {
  stops: Stop[];
  addStopFromPlace: (p: Place) => void;
  removeStop: (id: string) => void;
};

const Ctx = createContext<StopsCtx | null>(null);

export function StopsProvider({ children }: { children: ReactNode }) {
  const stops = useSyncExternalStore(
    subscribeToStops,
    getStops,
    getServerStops
  );

  // Add stop only if not already present
  const addStopFromPlace = (place: Place) => {
    const newStop = stopFromPlace(place);
    const current = getStops();
    const exists = current.some((s) => s.id === newStop.id);
    if (!exists) saveStops([...current, newStop]);
  };
  // Remove stop by id
  const removeStop = (id: string) => {
    saveStops(getStops().filter((s) => s.id !== id));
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
