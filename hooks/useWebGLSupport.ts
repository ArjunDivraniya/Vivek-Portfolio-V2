"use client";
import { useSyncExternalStore } from "react";

let cached: boolean | null = null;
function detectWebGL(): boolean {
  if (cached !== null) return cached;
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    cached = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    return cached;
  } catch {
    cached = false;
    return false;
  }
}
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(() => () => {}, detectWebGL, () => null);
}
