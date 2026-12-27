"use client";

import { useCallback, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

/**
 * Lightweight zero-rerender pointer spotlight controller writing strictly to CSS
 * custom properties (`--sp-x`, `--sp-y`, `--sp-op`) on fine-pointer hover devices.
 */
export function useGlassSpotlight<T extends HTMLElement>(ref: RefObject<T | null>) {
  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const el = ref.current;
      if (
        !el ||
        e.pointerType !== "mouse" ||
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ) {
        return;
      }
      const r = el.getBoundingClientRect();
      el.style.setProperty("--sp-x", `${e.clientX - r.left}px`);
      el.style.setProperty("--sp-y", `${e.clientY - r.top}px`);
      el.style.setProperty("--sp-op", "1");
    },
    [ref]
  );

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--sp-op", "0");
  }, [ref]);

  return { onPointerMove, onPointerLeave };
}
