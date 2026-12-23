"use client";
import { useEffect, useRef } from "react";

export default function MocksClient() {
  const startedRef = useRef(false);

  useEffect(() => {
    // Check if worker is already started or if mocks are disabled
    if (startedRef.current) return;
    if (process.env.NEXT_PUBLIC_MOCKS !== "true") return;

    // "msw/browser" can't be resolved in the server build, so keep it out of there
    if (typeof window !== "undefined") {
      startedRef.current = true;
      (async () => {
        const { worker } = await import("@/mocks/browser");
        await worker.start({ onUnhandledFrame: "warn" });
        console.info("[MSW] worker started");
      })();
    }
  }, []);

  return null;
}
