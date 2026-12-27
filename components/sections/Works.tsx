"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import type { GalleryProjectItem } from "@/data/projects";
import { useScrollLock } from "@/hooks/useScrollLock";
import { soundEngine } from "@/hooks/useSound";

const GalleryCanvas = dynamic(
  () => import("@/components/gallery/GalleryCanvas").then((m) => m.GalleryCanvas),
  { ssr: false }
);

export function Works() {
  const wrapperRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const [selected, setSelected] = useState<GalleryProjectItem | null>(null);
  const [inView, setInView] = useState(true);

  useScrollLock(Boolean(selected));

  // Pause Works WebGL render loop cleanly when scrolled far away
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "320px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    registerGsapPlugins();

    const ctx = gsap.context(() => {
      gsap.to({}, {
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = Math.max(0, Math.min(1, self.progress));
            const rawVel = self.getVelocity() * 0.00038;
            velocityRef.current = Math.max(-1.4, Math.min(1.4, rawVel));
          },
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="works"
      ref={wrapperRef}
      aria-label="Selected Works — Curved Vertical Video Gallery"
      className="relative z-20 -mt-[4svh] sm:-mt-[11svh] lg:-mt-[14svh] w-full"
    >
      {/* Responsive objectBoundingBox convex curve clipping the live WebGL gallery over the Hero */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="works-convex-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.0328 Q 0.5,-0.0234 1,0.0328 L 1,1 L 0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Responsive scroll runway scaled per viewport category */}
      <div
        className="relative h-[240svh] sm:h-[290svh] lg:h-[320svh] xl:h-[340svh] w-full bg-[#050505]"
        style={{
          clipPath: "url(#works-convex-clip)",
          WebkitClipPath: "url(#works-convex-clip)",
        }}
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#050505]">
          <GalleryCanvas
            progressRef={progressRef}
            velocityRef={velocityRef}
            onSelect={setSelected}
            active={inView}
          />
        </div>
      </div>

      {/* Subtle glowing orange hairline curved rim aligned cleanly with convex clipPath */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[9.5svh] sm:h-[11svh] lg:h-[12svh]"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <defs>
            <linearGradient id="works-rim-glow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,101,0,0)" />
              <stop offset="50%" stopColor="rgba(255,133,0,0.75)" />
              <stop offset="100%" stopColor="rgba(255,101,0,0)" />
            </linearGradient>
          </defs>
          <path
            d="M0,105 Q720,-75 1440,105"
            fill="none"
            stroke="url(#works-rim-glow)"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* Bottom curved arc exit with subtle orange rim blending seamlessly into Expertise */}
      <div className="pointer-events-none relative h-[10vw] sm:h-[8vw] max-h-[140px] w-full overflow-hidden bg-gradient-to-b from-[#050505] to-[#070707]">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="block h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="works-bottom-rim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,101,0,0)" />
              <stop offset="50%" stopColor="rgba(255,113,0,0.48)" />
              <stop offset="100%" stopColor="rgba(255,101,0,0)" />
            </linearGradient>
          </defs>
          <path d="M0,0 L1440,0 L1440,16 Q720,175 0,16 Z" fill="#050505" />
          <path
            d="M0,16 Q720,175 1440,16"
            fill="none"
            stroke="url(#works-bottom-rim)"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Vertical 9:16 fullscreen video viewer on click (uses 100dvh + safe-area insets) */}
      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Playing ${selected.title}`}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#050505]/96 backdrop-blur-2xl"
          style={{
            height: "100dvh",
            paddingTop: "max(1rem, calc(env(safe-area-inset-top, 0px) + 0.5rem))",
            paddingBottom: "max(1rem, calc(env(safe-area-inset-bottom, 0px) + 0.5rem))",
            paddingLeft: "max(1rem, env(safe-area-inset-left, 0px))",
            paddingRight: "max(1rem, env(safe-area-inset-right, 0px))",
          }}
          onClick={() => setSelected(null)}
        >
          <div
            className="relative flex w-full max-w-[420px] flex-col gap-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 text-white">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF8500]">
                  {selected.category}
                </p>
                <h2 className="truncate font-display text-2xl uppercase tracking-tight">
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelected(null);
                }}
                aria-label="Close video viewer"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#FF6500] hover:text-black transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative mx-auto aspect-[9/16] w-[min(calc(100vw-2rem),calc(72dvh*9/16))] max-h-[72dvh] overflow-hidden rounded-xl border border-white/15 bg-black">
              <video
                src={selected.videoUrl}
                poster={selected.thumbnail}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain"
              />
            </div>

            {selected.instagramUrl ? (
              <a
                href={selected.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] w-fit items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75 hover:text-[#FF8500] transition-colors"
              >
                <span>Open on Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
