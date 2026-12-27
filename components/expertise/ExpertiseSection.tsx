"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { scheduleScrollRefresh } from "@/components/effects/SmoothScroll";
import { CATEGORIES, type CategoryConfig } from "@/data/categories";
import { getProjectCountForCategory } from "@/lib/categoryUtils";
import { soundEngine } from "@/hooks/useSound";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AmbientGlow } from "@/components/effects/AmbientGlow";
import { LiquidGlassButton } from "@/components/glass/LiquidGlassButton";
import { cn } from "@/lib/utils";

function AccordionPreviewMedia({
  category,
  active,
}: {
  category: CategoryConfig;
  active: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [active]);

  return (
    <div className="grid w-full grid-cols-3 items-center gap-2 min-[390px]:gap-2.5 sm:gap-3.5 lg:gap-4 pt-1">
      {/* Left supporting 9:16 vertical reel */}
      <div
        className="relative aspect-[9/16] w-full overflow-hidden rounded-lg sm:rounded-xl border border-white/12 bg-[#101010] opacity-80 sm:opacity-65 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          transform: active ? "translateY(8px) scale(0.96)" : "translateY(20px) scale(0.9)",
        }}
      >
        <Image
          src={category.supportingImages[0]}
          alt={`${category.title} preview 1`}
          fill
          sizes="(max-width: 640px) 30vw, 180px"
          className="object-cover"
        />
      </div>

      {/* Primary Center Featured 9:16 Vertical Reel (live muted loop) */}
      <div
        className="relative aspect-[9/16] w-full overflow-hidden rounded-xl sm:rounded-2xl border border-[#FF6500]/55 bg-[#101010] shadow-[0_24px_60px_rgba(0,0,0,0.7)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          transform: active ? "translateY(-4px) scale(1.04)" : "translateY(14px) scale(0.94)",
        }}
      >
        <Image
          src={category.poster}
          alt={category.title}
          fill
          sizes="(max-width: 640px) 32vw, 220px"
          className="object-cover"
        />
        {active ? (
          <video
            ref={videoRef}
            src={category.previewVideo}
            poster={category.poster}
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
        />
      </div>

      {/* Right supporting 9:16 vertical reel */}
      <div
        className="relative aspect-[9/16] w-full overflow-hidden rounded-lg sm:rounded-xl border border-white/12 bg-[#101010] opacity-80 sm:opacity-65 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          transform: active ? "translateY(8px) scale(0.96)" : "translateY(20px) scale(0.9)",
        }}
      >
        <Image
          src={category.supportingImages[1]}
          alt={`${category.title} preview 2`}
          fill
          sizes="(max-width: 640px) 30vw, 180px"
          className="object-cover"
        />
      </div>
    </div>
  );
}

export function ExpertiseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hoverTimerRef = useRef<number | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  // Keep downstream ScrollTrigger offsets (About / Contact) synced after accordion height settles
  useEffect(() => {
    scheduleScrollRefresh(420);
  }, [activeId]);

  // Auto-open active category row based on scroll position on mobile / touch screens (no hover)
  useEffect(() => {
    if (typeof window === "undefined" || reducedMotion) return;
    const supportsHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (supportsHover && window.innerWidth >= 768) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;
        const centerY = window.innerHeight * 0.5;
        visible.sort(
          (a, b) =>
            Math.abs(a.boundingClientRect.top + a.boundingClientRect.height / 2 - centerY) -
            Math.abs(b.boundingClientRect.top + b.boundingClientRect.height / 2 - centerY)
        );
        const id = (visible[0].target as HTMLElement).dataset.categoryId;
        if (id) setActiveId(id);
      },
      { rootMargin: "-30% 0px -30% 0px", threshold: 0.1 }
    );

    rowRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    registerGsapPlugins();

    const mm = gsap.matchMedia();
    mm.add({ reducedMotion: "(prefers-reduced-motion: reduce)" }, (ctx) => {
      if (ctx.conditions?.reducedMotion) return;

      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.0,
            ease: "power4.out",
            scrollTrigger: { trigger: el, start: "top 82%", once: true },
          }
        );
      }
      const headItems = headingRef.current?.querySelectorAll("[data-exp-head]");
      if (headItems?.length) {
        gsap.from(headItems, {
          yPercent: 105,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
        });
      }
    }, el);

    return () => mm.revert();
  }, []);

  const handleEnter = (id: string) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      if (activeId !== id) soundEngine.playHover();
      setActiveId(id);
    }, 65);
  };

  const handleLeaveAccordion = () => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    setActiveId(null);
  };

  return (
    <section
      id="expertise"
      ref={sectionRef}
      aria-label="Creative Expertise"
      className="relative z-25 w-full bg-[#070707] py-16 sm:py-24 lg:py-32 text-[#F7F7F5]"
    >
      {/* Slow GPU-composited ambient orange background illumination */}
      <AmbientGlow mood="orange" intensity="low" />

      <div className="relative z-10 mx-auto w-full max-w-[1800px] px-[var(--page-padding)]">
        {/* Thin expanding orange hairline with subtle travelling highlight */}
        <div
          ref={lineRef}
          aria-hidden="true"
          className="lg-hairline-glow mb-8 sm:mb-10 origin-left"
          style={
            {
              background:
                "linear-gradient(to right, rgba(255,101,0,0.65), rgba(255,133,0,0.32), transparent)",
              "--line-duration": "13s",
              "--line-delay": "1.2s",
            } as React.CSSProperties
          }
        />

        {/* Editorial Section Heading */}
        <div
          ref={headingRef}
          className="mb-12 sm:mb-18 lg:mb-20 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-end"
        >
          <div className="lg:col-span-8">
            <h2 className="font-display text-[clamp(2.65rem,9vw,8.6rem)] uppercase leading-[0.88] tracking-[-0.02em]">
              <span className="block overflow-hidden">
                <span data-exp-head className="block text-[#F7F7F5]">
                  ONE CREATOR.
                </span>
              </span>
              <span className="block overflow-hidden">
                <span data-exp-head className="block text-[#FF6500]">
                  MANY STORIES.
                </span>
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4 overflow-hidden">
            <p
              data-exp-head
              className="max-w-sm font-sans text-[clamp(0.875rem,1.05vw,1rem)] leading-relaxed text-[#A3A3A3] lg:ml-auto lg:text-right"
            >
              From timeless wedding moments to impactful brand campaigns, every
              story deserves its own visual language.
            </p>
          </div>
        </div>

        {/* Six Connected Full-Width Interactive Expanding Video Panels */}
        <div
          onPointerLeave={handleLeaveAccordion}
          className="flex flex-col border-t border-white/12"
        >
          {CATEGORIES.map((category, idx) => {
            const isExpanded = activeId === category.id;
            const count = getProjectCountForCategory(category.slug);

            return (
              <div
                key={category.id}
                data-category-id={category.id}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") handleEnter(category.id);
                }}
                className={cn(
                  "group relative overflow-hidden border-b border-white/12 transition-[background-color,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  isExpanded
                    ? "bg-[#101010] border-[#FF6500]/35"
                    : "bg-[#070707] hover:bg-[#0D0D0D]"
                )}
              >
                {/* Ambient orange glow inside active row */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: isExpanded ? 1 : 0,
                    background:
                      "radial-gradient(ellipse 50% 80% at 72% 50%, rgba(255,101,0,0.18), transparent 72%)",
                  }}
                />
                {/* Illuminated top border line when panel is expanded */}
                {isExpanded ? (
                  <div
                    aria-hidden="true"
                    className="lg-hairline-glow absolute inset-x-0 top-0"
                    style={
                      {
                        "--line-duration": "6s",
                        "--line-delay": "0s",
                      } as React.CSSProperties
                    }
                  />
                ) : null}

                {/* Header row */}
                <div className="relative z-10 flex min-h-[82px] sm:min-h-[108px] lg:min-h-[116px] w-full items-center justify-between gap-3 sm:gap-4 py-3.5 sm:py-4 px-1 sm:px-4">
                  {/* Left: Number + Oversized Title */}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveId(isExpanded ? null : category.id);
                    }}
                    aria-expanded={isExpanded}
                    className="flex min-w-0 flex-1 items-baseline gap-3 sm:gap-7 text-left cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className={cn(
                        "shrink-0 font-mono text-[11px] sm:text-sm font-semibold tracking-[0.14em] transition-colors duration-300",
                        isExpanded ? "text-[#FF6500]" : "text-[#777777]"
                      )}
                    >
                      {category.number}
                    </span>

                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 sm:gap-x-4 gap-y-0.5">
                      <span
                        className={cn(
                          "font-display text-[clamp(1.68rem,4.5vw,4.3rem)] uppercase leading-[0.94] tracking-[-0.015em] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                          isExpanded
                            ? "translate-x-1 sm:translate-x-2 text-[#F7F7F5]"
                            : "text-[#F7F7F5]/82 group-hover:translate-x-1.5 group-hover:text-[#F7F7F5]"
                        )}
                      >
                        {category.title}
                      </span>
                      <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.18em] text-[#777777]">
                        {String(count).padStart(2, "0")} {count === 1 ? "cut" : "cuts"}
                      </span>
                    </div>
                  </button>

                  {/* Right: Direct link arrow (44px+ comfortable tap target) */}
                  <Link
                    href={`/work/${category.slug}`}
                    onClick={() => soundEngine.playClick()}
                    aria-label={`Open ${category.title} portfolio`}
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                      isExpanded
                        ? "border-[#FF6500] bg-[#FF6500] text-[#070707] rotate-45"
                        : "border-white/15 bg-white/5 text-[#F7F7F5] hover:border-[#FF6500]/60"
                    )}
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </Link>
                </div>

                {/* Expandable cinematic preview drawer using GPU-smooth CSS grid-rows transition */}
                <div
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isExpanded
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0 pointer-events-none"
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center px-1 sm:px-4 pb-7 sm:pb-10 pt-1.5 sm:pt-2">
                      {/* Left editorial copy + services + floating glass CTA */}
                      <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF8500] mb-2">
                            {category.subtitle}
                          </p>
                          <p className="max-w-md font-sans text-sm sm:text-base leading-relaxed text-[#A3A3A3]">
                            {category.description}
                          </p>
                        </div>

                        <ul className="flex flex-wrap gap-1.5 sm:gap-2">
                          {category.services.slice(0, 5).map((service) => (
                            <li
                              key={service}
                              className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 sm:px-3 py-1 font-mono text-[9px] sm:text-[9.5px] uppercase tracking-[0.12em] text-[#F7F7F5]/85"
                            >
                              {service}
                            </li>
                          ))}
                        </ul>

                        <div className="pt-1">
                          <LiquidGlassButton
                            href={`/work/${category.slug}`}
                            variant="orange"
                            magnetic
                            reflection
                            sweepDelay={`${idx * 1.4}s`}
                          >
                            <span>{category.ctaLabel}</span>
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </LiquidGlassButton>
                        </div>
                      </div>

                      {/* Right 9:16 vertical triptych reel preview */}
                      <div className="lg:col-span-7">
                        <AccordionPreviewMedia category={category} active={isExpanded} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
