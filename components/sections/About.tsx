"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { ABOUT_CONFIG } from "@/data/about";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { AmbientGlow } from "@/components/effects/AmbientGlow";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { cn } from "@/lib/utils";

const AboutScene = dynamic(
  () => import("@/components/about/AboutScene").then((m) => m.AboutScene),
  { ssr: false }
);

function FloatingGlassPanel({
  index,
  title,
  body,
  sub,
  floatClass,
  sweepDelay,
  orbitDuration,
  className,
}: {
  index: string;
  title: string;
  body: string;
  sub: string;
  floatClass?: string;
  sweepDelay?: string;
  orbitDuration?: string;
  className?: string;
}) {
  const tiltRef = useRef<HTMLDivElement>(null);

  return (
    <div data-about-panel className={cn("group", className)}>
      {/* Nested gentle automatic float wrapper (isolated from GSAP scroll transforms!) */}
      <div className={floatClass}>
        <div
          ref={tiltRef}
          onPointerMove={(e) => {
            if (
              e.pointerType !== "mouse" ||
              !tiltRef.current ||
              !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
              window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ) {
              return;
            }
            const r = tiltRef.current.getBoundingClientRect();
            const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
            const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
            tiltRef.current.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
          }}
          onPointerLeave={() => {
            if (tiltRef.current) {
              tiltRef.current.style.transform =
                "perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)";
            }
          }}
          className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        >
          <GlassSurface
            variant="dark"
            spotlight
            reflection
            animatedBorder
            sweepDelay={sweepDelay}
            sweepDuration="12s"
            orbitDuration={orbitDuration}
            className="rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5 lg:p-6 text-[#F5F2ED]"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2.5">
              <span className="font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FF8500]">
                {index}
              </span>
              <span className="h-px flex-1 bg-white/15 ml-2" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base sm:text-lg lg:text-xl uppercase tracking-wide text-[#F5F2ED]">
              {title}
            </h3>
            <p className="mt-1 sm:mt-1.5 font-sans text-[11.5px] sm:text-xs lg:text-[13px] leading-snug sm:leading-relaxed text-[#F5F2ED]/88">
              {body}
            </p>
            <p className="mt-1.5 sm:mt-2 font-mono text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.14em] text-[#A8A8A8]">
              {sub}
            </p>
          </GlassSurface>
        </div>
      </div>
    </div>
  );
}

/**
 * BEHIND THE FRAMES — Single continuous pinned cinematic 3D About experience.
 *
 * Uses gsap.matchMedia() for dedicated zero-overlap compositions:
 * - Mobile & Tablet Portrait (< 1024px): Centered portrait + filmstrip, sequential Bio -> Panels.
 * - Laptop & Desktop (1024px+): Signature asymmetrical split (portrait shifts left, bio + panels right).
 */
export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const glowRef = useRef<HTMLDivElement>(null);

  const introRef = useRef<HTMLDivElement>(null);
  const brandFirstRef = useRef<HTMLDivElement>(null);
  const brandLastRef = useRef<HTMLDivElement>(null);
  const bioWrapRef = useRef<HTMLDivElement>(null);
  const panelsWrapRef = useRef<HTMLDivElement>(null);
  const orangeBloomRef = useRef<HTMLDivElement>(null);

  const [inView, setInView] = useState(false);
  const reducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();

  const bioWords = ABOUT_CONFIG.bioText.split(" ");
  const highlightSet = new Set(
    ABOUT_CONFIG.bioHighlights.map((w) => w.toLowerCase())
  );

  // Pause WebGL render loop cleanly whenever About is offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "220px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    registerGsapPlugins();

    const wordEls = bioWrapRef.current?.querySelectorAll<HTMLSpanElement>("[data-bio-word]");
    const panelEls = panelsWrapRef.current?.querySelectorAll<HTMLElement>("[data-about-panel]");

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 1024px)",
        compact: "(max-width: 1023px)",
        reduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, reduced } = context.conditions ?? {};
        if (reduced) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.65,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              progressRef.current = self.progress;
              velocityRef.current = Math.max(
                -1.4,
                Math.min(1.4, self.getVelocity() * 0.0004)
              );
            },
          },
        });

        // Compact left-corner BEHIND THE FRAMES title
        if (introRef.current) {
          tl.fromTo(
            introRef.current,
            { opacity: 1, y: 0 },
            { opacity: 0, y: -24, duration: 0.14, ease: "power2.in" },
            0.22
          );
        }

        // Oversized VIVEK / BHATT drifting behind portrait
        if (brandFirstRef.current && brandLastRef.current) {
          tl.fromTo(
            brandFirstRef.current,
            { opacity: 0.85, xPercent: 4 },
            { opacity: 0.85, xPercent: desktop ? -16 : -10, duration: 0.78, ease: "none" },
            0
          )
            .to(brandFirstRef.current, { opacity: 0, duration: 0.14 }, 0.78)
            .fromTo(
              brandLastRef.current,
              { opacity: 0.85, xPercent: -4 },
              { opacity: 0.85, xPercent: desktop ? 16 : 10, duration: 0.78, ease: "none" },
              0
            )
            .to(brandLastRef.current, { opacity: 0, duration: 0.14 }, 0.78);
        }

        if (desktop) {
          // Desktop split: Bio and Glass Panels coexist cleanly on right half
          if (bioWrapRef.current) {
            tl.fromTo(
              bioWrapRef.current,
              { opacity: 0, y: 34 },
              { opacity: 1, y: 0, duration: 0.1, ease: "power3.out" },
              0.38
            ).to(
              bioWrapRef.current,
              { opacity: 0, y: -26, duration: 0.08, ease: "power2.in" },
              0.83
            );
          }
          if (wordEls?.length) {
            tl.to(
              wordEls,
              {
                color: (_i: number, target: HTMLElement) =>
                  target.dataset.accent === "true" ? "#FF6500" : "#F5F2ED",
                opacity: 1,
                stagger: 0.01,
                duration: 0.025,
                ease: "none",
              },
              0.42
            );
          }
          if (panelEls?.length) {
            tl.fromTo(
              panelEls,
              { opacity: 0, y: 38, scale: 0.94 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                stagger: 0.045,
                duration: 0.09,
                ease: "power3.out",
              },
              0.56
            ).to(
              panelEls,
              { opacity: 0, y: -22, scale: 0.95, duration: 0.07, stagger: 0.015 },
              0.85
            );
          }
        } else {
          // Mobile / Tablet: Strict sequential Bio -> Glass Panels (ZERO overlap!)
          if (bioWrapRef.current) {
            tl.fromTo(
              bioWrapRef.current,
              { opacity: 0, y: 26 },
              { opacity: 1, y: 0, duration: 0.08, ease: "power3.out" },
              0.28
            ).to(
              bioWrapRef.current,
              { opacity: 0, y: -18, duration: 0.06, ease: "power2.in" },
              0.56
            );
          }
          if (wordEls?.length) {
            tl.to(
              wordEls,
              {
                color: (_i: number, target: HTMLElement) =>
                  target.dataset.accent === "true" ? "#FF6500" : "#F5F2ED",
                opacity: 1,
                stagger: 0.008,
                duration: 0.018,
                ease: "none",
              },
              0.32
            );
          }
          if (panelEls?.length) {
            tl.fromTo(
              panelEls,
              { opacity: 0, y: 28, scale: 0.96 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                stagger: 0.035,
                duration: 0.07,
                ease: "power3.out",
              },
              0.62
            ).to(
              panelEls,
              { opacity: 0, y: -16, scale: 0.96, duration: 0.06, stagger: 0.01 },
              0.85
            );
          }
        }

        // Smooth vertical dissolve directly into Contact's #F1EEE9
        if (orangeBloomRef.current) {
          tl.fromTo(
            orangeBloomRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.16, ease: "power2.inOut" },
            0.86
          );
        }
      },
      el
    );

    return () => mm.revert();
  }, [reducedMotion]);

  // Accessible static fallback when reduced motion or no WebGL
  if (reducedMotion || webgl === false) {
    return (
      <section
        id="about"
        aria-label="About Vivek Bhatt"
        className="relative z-30 w-full bg-[#070707] py-20 sm:py-28 text-[#F5F2ED]"
      >
        <div className="mx-auto grid w-[92%] max-w-[1280px] grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="md:col-span-5">
            <div className="relative aspect-[2/3] max-w-[380px] mx-auto overflow-hidden rounded-2xl border border-[#FF6500]/35">
              <Image
                src={ABOUT_CONFIG.portrait}
                alt={ABOUT_CONFIG.portraitAlt}
                fill
                sizes="(max-width: 768px) 85vw, 380px"
                className="object-cover object-top grayscale contrast-110"
              />
            </div>
          </div>
          <div className="md:col-span-7 flex flex-col gap-5 sm:gap-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF8500]">
              {ABOUT_CONFIG.eyebrow}
            </span>
            <h2 className="font-display text-[clamp(2.8rem,7vw,5.8rem)] uppercase leading-[0.88] text-[#F5F2ED]">
              {ABOUT_CONFIG.introLine1}{" "}
              <span className="text-[#FF6500]">{ABOUT_CONFIG.introLine2}</span>
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-[#F5F2ED]/90">
              {ABOUT_CONFIG.bioText}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2">
              {ABOUT_CONFIG.panels.map((panel) => (
                <FloatingGlassPanel key={panel.index} {...panel} />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="About — Behind The Frames"
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          !window.matchMedia("(hover: hover) and (pointer: fine)").matches
        ) {
          return;
        }
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        mouseRef.current.x = nx;
        mouseRef.current.y = ny;
        if (glowRef.current) {
          glowRef.current.style.setProperty("--ab-x", `${50 + nx * 18}%`);
          glowRef.current.style.setProperty("--ab-y", `${48 + ny * 14}%`);
        }
      }}
      onPointerLeave={() => {
        mouseRef.current.x = 0;
        mouseRef.current.y = 0;
      }}
      className="relative z-30 h-[310svh] sm:h-[340svh] lg:h-[400vh] w-full bg-[#070707]"
    >
      {/* Sticky full-viewport stage */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#070707]">
        {/* Large soft ambient orange backlight + slow drifting atmospheric glow */}
        <AmbientGlow mood="orange" intensity="medium" />
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 48% at var(--ab-x, 50%) var(--ab-y, 48%), rgba(255,101,0,0.28), rgba(184,62,0,0.1) 42%, transparent 72%)",
          }}
        />

        {/* Layer 1: Oversized drifting VIVEK / BHATT background typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden select-none"
        >
          <div
            ref={brandFirstRef}
            className="font-display text-[clamp(4.4rem,21vw,19rem)] uppercase leading-[0.8] tracking-[-0.03em] text-[#F5F2ED]/16 opacity-85 will-change-transform"
          >
            {ABOUT_CONFIG.brandFirst}
          </div>
          <div
            ref={brandLastRef}
            className="font-display text-[clamp(4.4rem,21vw,19rem)] uppercase leading-[0.8] tracking-[-0.03em] text-transparent opacity-85 will-change-transform"
            style={{ WebkitTextStroke: "1.5px rgba(255,101,0,0.42)" }}
          >
            {ABOUT_CONFIG.brandLast}
          </div>
        </div>

        {/* Layer 2: Single shared Three.js WebGL scene (Portrait + 3D Curved 35mm Filmstrip) */}
        <div className="absolute inset-0 z-20">
          <AboutScene
            progressRef={progressRef}
            velocityRef={velocityRef}
            mouseRef={mouseRef}
            active={inView}
          />
        </div>

        {/* Layer 3: Compact top-left editorial title respecting safe-area insets */}
        <div
          ref={introRef}
          className="pointer-events-none absolute left-4 sm:left-8 lg:left-14 z-30 flex flex-col items-start text-left opacity-100 will-change-transform"
          style={{
            top: "max(4.5rem, calc(env(safe-area-inset-top, 0px) + 3.6rem))",
          }}
        >
          <div className="mb-2 flex items-center gap-2.5">
            <span className="h-px w-6 sm:w-7 bg-[#FF6500]" aria-hidden="true" />
            <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.24em] text-[#FF8500]">
              {ABOUT_CONFIG.eyebrow}
            </span>
          </div>
          <h2 className="font-display text-[clamp(1.9rem,5vw,4.6rem)] uppercase leading-[0.88] tracking-[-0.02em] text-[#F5F2ED]">
            <span className="block">{ABOUT_CONFIG.introLine1}</span>
            <span className="block text-[#FF6500]">{ABOUT_CONFIG.introLine2}</span>
          </h2>
        </div>

        {/* Layer 4 — Biography: Bottom-centered sequentially on mobile/tablet; right column on desktop */}
        <div
          ref={bioWrapRef}
          className="pointer-events-none absolute inset-x-4 sm:inset-x-8 bottom-7 sm:bottom-10 lg:inset-x-auto lg:bottom-auto lg:top-[30%] lg:-translate-y-1/2 lg:left-[49%] lg:right-[5%] z-30 mx-auto max-w-xl lg:max-w-xl text-center lg:text-left opacity-0 will-change-transform"
          style={{
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          <div className="rounded-2xl bg-[#070707]/68 p-4 sm:p-5 lg:rounded-none lg:bg-transparent lg:p-0 backdrop-blur-md lg:backdrop-blur-none border border-white/10 lg:border-0">
            <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#FF8500] mb-2">
              {ABOUT_CONFIG.roleLine}
            </p>
            <h2 className="font-display text-[clamp(1.85rem,4.8vw,4.5rem)] uppercase leading-[0.9] tracking-[-0.015em] text-[#F5F2ED]">
              <span className="block">{ABOUT_CONFIG.bioHeadingLine1}</span>
              <span className="block text-[#FF6500]">
                {ABOUT_CONFIG.bioHeadingLine2}
              </span>
            </h2>
            <p className="mt-3 sm:mt-4 lg:mt-5 font-sans text-sm sm:text-base lg:text-[21px] leading-[1.45] font-medium">
              {bioWords.map((word, idx) => {
                const clean = word.toLowerCase().replace(/[^a-z0-9]/g, "");
                const isAccent = highlightSet.has(clean);
                return (
                  <span key={`${word}-${idx}`}>
                    <span
                      data-bio-word
                      data-accent={isAccent ? "true" : "false"}
                      className="text-[#6A6A6A] opacity-80 transition-colors"
                    >
                      {word}
                    </span>{" "}
                  </span>
                );
              })}
            </p>
          </div>
        </div>

        {/* Layer 5 — Three Glass Panels: Full-width clean layout on mobile/tablet; right half on desktop */}
        <div
          ref={panelsWrapRef}
          className="pointer-events-auto absolute inset-x-3.5 sm:inset-x-6 lg:inset-x-auto lg:left-[49%] lg:right-[5%] bottom-5 sm:bottom-8 lg:bottom-10 z-30 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 lg:gap-4"
          style={{
            paddingBottom: "env(safe-area-inset-bottom, 0px)",
          }}
        >
          {ABOUT_CONFIG.panels.map((panel, i) => (
            <FloatingGlassPanel
              key={panel.index}
              {...panel}
              floatClass={i === 0 ? "lg-float-1" : i === 1 ? "lg-float-2" : "lg-float-3"}
              sweepDelay={`${i * 2.8}s`}
              orbitDuration={i === 0 ? "9s" : i === 1 ? "11.5s" : "13.5s"}
              className={cn(
                "opacity-0",
                i === 1 && "lg:-translate-y-4"
              )}
            />
          ))}
        </div>

        {/* Layer 6 — Soft vertical dissolve directly into Contact's #F1EEE9 */}
        <div
          ref={orangeBloomRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40 opacity-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,7,0.35) 0%, rgba(255,101,0,0.18) 38%, #F1EEE9 100%)",
          }}
        />
      </div>
    </section>
  );
}
