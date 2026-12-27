"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, registerGsapPlugins } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

let refreshTimer: number | null = null;

export function scheduleScrollRefresh(delayMs = 180): void {
  if (typeof window === "undefined") return;
  if (refreshTimer !== null) window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    refreshTimer = null;
    ScrollTrigger.refresh();
  }, delayMs);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    registerGsapPlugins();
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
      syncTouch: false,
    });

    const win = window as unknown as { __lenis?: Lenis };
    win.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Refresh once webfonts finish loading so heights & Split/ScrollTrigger stay exact
    document.fonts?.ready?.then(() => scheduleScrollRefresh(80));

    // Ignore minor vertical-only mobile address-bar resizes to prevent jumps
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    const onResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const widthChanged = Math.abs(nextW - lastW) > 1;
      const largeHeightChange = Math.abs(nextH - lastH) > 120;

      if (widthChanged || !isTouch || largeHeightChange) {
        lastW = nextW;
        lastH = nextH;
        scheduleScrollRefresh(200);
      }
    };

    const onOrientationChange = () => {
      lastW = window.innerWidth;
      lastH = window.innerHeight;
      scheduleScrollRefresh(260);
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onOrientationChange);

    return () => {
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
        refreshTimer = null;
      }
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onOrientationChange);
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (win.__lenis === lenis) delete win.__lenis;
    };
  }, [reducedMotion]);

  return <>{children}</>;
}
