"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Shared scroll-scrubbed wrapper smoothly transitioning background color
 * from About's deep black (#070707) straight into Contact's warm off-white (#F1EEE9)
 * with zero blank orange screen or hard dividing line.
 */
export function BackgroundTransition({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    registerGsapPlugins();

    const contactEl = document.getElementById("contact");
    if (!contactEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { backgroundColor: "#070707" },
        {
          backgroundColor: "#F1EEE9",
          ease: "none",
          scrollTrigger: {
            trigger: contactEl,
            start: "top 95%",
            end: "top 30%",
            scrub: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      className="relative z-30 w-full"
      style={{ backgroundColor: "#070707" }}
    >
      {children}
    </div>
  );
}
