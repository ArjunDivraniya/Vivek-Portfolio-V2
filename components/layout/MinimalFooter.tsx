"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export function MinimalFooter() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const current = new Date().getFullYear();
    if (current !== 2026) {
      const raf = window.requestAnimationFrame(() => setYear(current));
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  return (
    <footer className="mt-16 sm:mt-24">
      {/* Hairline divider with subtle slow travelling orange light segment */}
      <div
        aria-hidden="true"
        className="lg-hairline-glow lg-hairline-glow--light mb-6"
        style={
          {
            "--line-duration": "15s",
            "--line-delay": "2s",
          } as CSSProperties
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] uppercase tracking-[0.2em] text-[#555555]">
        <p>
          © {year} {PORTFOLIO_DATA.name}. All rights reserved.
        </p>
        <p>{PORTFOLIO_DATA.footer.rightText}</p>
      </div>
    </footer>
  );
}
