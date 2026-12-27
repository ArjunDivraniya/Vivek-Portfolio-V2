"use client";

import { useSyncExternalStore } from "react";
import type { PerformanceTier } from "@/lib/responsive/performanceConfig";

function detectTier(): PerformanceTier {
  if (typeof window === "undefined") return "medium";

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  if (nav.connection?.saveData) return "low";
  if (
    nav.connection?.effectiveType &&
    /2g|slow-2g/.test(nav.connection.effectiveType)
  ) {
    return "low";
  }

  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const width = window.innerWidth;

  if (cores <= 2 || mem <= 2) return "low";
  if (width >= 1024 && cores >= 6 && mem >= 6) return "high";
  if (width < 640 && (cores <= 4 || mem <= 4)) return "medium";
  return "medium";
}

let cachedTier: PerformanceTier | null = null;
function getSnapshot(): PerformanceTier {
  if (cachedTier === null) cachedTier = detectTier();
  return cachedTier;
}

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const onResize = () => {
    const next = detectTier();
    if (next !== cachedTier) {
      cachedTier = next;
      cb();
    }
  };
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}

export function usePerformanceTier(): PerformanceTier {
  return useSyncExternalStore(subscribe, getSnapshot, () => "medium");
}
