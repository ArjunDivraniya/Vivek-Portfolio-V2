"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface DistortedTypographyProps {
  text?: string;
  className?: string;
}

/**
 * Renders the oversized PORTFOLIO wordmark into an offscreen high-res canvas
 * using Anton and applies real per-pixel barrel / fisheye curvature so the
 * center letters swell vertically and outer letters bend organically outward.
 * Dynamically tuned across 320px phones, short mobile landscape, laptops, and ultrawides.
 */
export function DistortedTypography({
  text = "PORTFOLIO",
  className,
}: DistortedTypographyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isShortLandscape = vw > vh && vh <= 520;
      const isXsMobile = vw < 360;

      const dpr = Math.min(window.devicePixelRatio || 1, vw < 640 ? 1.5 : 1.75);
      // Cap slightly on ultrawide so wordmark stays epic without absurd GPU canvas sizes
      const cssW = Math.min(vw * 0.96, 1980);
      const maxH = isShortLandscape ? vh * 0.56 : vh * 0.62;
      const minH = isXsMobile ? 165 : isShortLandscape ? 140 : 210;
      const cssH = Math.max(minH, Math.min(maxH, cssW * 0.42));

      const w = Math.round(cssW * dpr);
      const h = Math.round(cssH * dpr);

      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const src = document.createElement("canvas");
      src.width = w;
      src.height = h;
      const sctx = src.getContext("2d");
      if (!sctx) return;

      const fontSize = Math.round(w * (isShortLandscape ? 0.195 : 0.228));
      sctx.font = `400 ${fontSize}px "Anton", Impact, "Arial Narrow", sans-serif`;
      sctx.textAlign = "center";
      sctx.textBaseline = "middle";
      sctx.fillStyle = "#080808";
      sctx.save();
      sctx.translate(w / 2, h * 0.52);
      sctx.scale(1.03, isShortLandscape ? 1.12 : 1.24);
      sctx.fillText(text, 0, 0);
      sctx.restore();

      const srcData = sctx.getImageData(0, 0, w, h).data;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const outImg = ctx.createImageData(w, h);
      const out = outImg.data;

      const cx = w * 0.5;
      const cy = h * 0.52;
      const invHalfW = 1 / cx;
      const invHalfH = 1 / (h * 0.5);

      // Softer barrel bulge on narrow phones so every letter stays crisp and readable
      const bulgeStrength = vw < 480 ? 0.26 : 0.34;
      const bulgeBase = 1 - bulgeStrength;

      const sampleAlpha = (sx: number, sy: number) => {
        if (sx < 0 || sy < 0 || sx >= w - 1 || sy >= h - 1) return 0;
        const x0 = sx | 0;
        const y0 = sy | 0;
        const fx = sx - x0;
        const fy = sy - y0;
        const i00 = (y0 * w + x0) * 4 + 3;
        const a0 = srcData[i00] + (srcData[i00 + 4] - srcData[i00]) * fx;
        const i10 = i00 + w * 4;
        const a1 = srcData[i10] + (srcData[i10 + 4] - srcData[i10]) * fx;
        return a0 + (a1 - a0) * fy;
      };

      for (let y = 0; y < h; y++) {
        const ny = (y - cy) * invHalfH;
        const ny2 = ny * ny;
        const rowOffset = y * w * 4;

        for (let x = 0; x < w; x++) {
          const nx = (x - cx) * invHalfW;
          const nx2 = nx * nx;

          const barrel = bulgeBase + bulgeStrength * (nx2 * 0.92 + ny2 * 0.55);
          const sx = cx + nx * barrel * cx;
          const sy = cy + (ny * barrel + 0.08 * (1 - nx2)) * (h * 0.5);

          const alpha = sampleAlpha(sx, sy);
          if (alpha > 1) {
            const p = rowOffset + x * 4;
            const edgeTint = Math.max(0, (Math.abs(nx) - 0.72) * 1.45);
            out[p] = Math.min(255, Math.round(10 + edgeTint * 28));
            out[p + 1] = Math.min(255, Math.round(10 + edgeTint * 8));
            out[p + 2] = 10;
            out[p + 3] = Math.round(alpha);
          }
        }
      }

      ctx.putImageData(outImg, 0, 0);
    };

    const scheduleDraw = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        draw();
      });
    };

    const run = async () => {
      if (document.fonts?.load) {
        try {
          await document.fonts.load('400 120px "Anton"');
        } catch {
          // continue with fallback font
        }
      }
      draw();
    };

    run();
    window.addEventListener("resize", scheduleDraw, { passive: true });
    window.addEventListener("orientationchange", scheduleDraw);
    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", scheduleDraw);
      window.removeEventListener("orientationchange", scheduleDraw);
    };
  }, [text]);

  return (
    <div className={cn("relative flex w-full items-center justify-center select-none", className)}>
      <h1 className="sr-only">{text} — Vivek Bhatt</h1>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block max-w-full pointer-events-none"
      />
    </div>
  );
}
