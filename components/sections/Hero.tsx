"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGsapPlugins } from "@/lib/gsap";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { DistortedTypography } from "@/components/effects/DistortedTypography";

const REAR_HAND_SRC = "/images/hero/iphone17-rear-hand.png";

/**
 * Clean cinematic single-screen Hero:
 * - Vibrant orange radial gradient + subtle vignette
 * - Oversized barrel/fisheye-distorted PORTFOLIO typography
 * - Real monochrome human hand holding the Deep Blue iPhone 17 Pro backside
 * - Responsive GSAP matchMedia entrance, gentle breathing float, pointer parallax
 *   (hover/fine-pointer only), and scroll-depth separation as Works rises over it.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const firstNameRef = useRef<HTMLSpanElement>(null);
  const lastNameRef = useRef<HTMLSpanElement>(null);
  const handRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    registerGsapPlugins();

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 1024px)",
        tablet: "(min-width: 768px) and (max-width: 1023px)",
        mobile: "(max-width: 767px)",
        shortLandscape: "(orientation: landscape) and (max-height: 520px)",
        reducedMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, mobile, shortLandscape, reducedMotion } =
          context.conditions ?? {};

        if (reducedMotion) return;

        // Smooth entrance sequence tuned per viewport size
        const tl = gsap.timeline();
        if (wordRef.current) {
          tl.fromTo(
            wordRef.current,
            { scale: mobile ? 1.04 : 1.06, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: mobile ? 0.75 : 0.95,
              ease: "expo.out",
            },
            0
          );
        }
        if (handRef.current) {
          tl.fromTo(
            handRef.current,
            { yPercent: mobile ? 9 : 12, opacity: 0, scale: 0.97 },
            {
              yPercent: 0,
              opacity: 1,
              scale: 1,
              duration: mobile ? 0.9 : 1.1,
              ease: "power4.out",
            },
            0.08
          );
        }
        if (firstNameRef.current) {
          tl.fromTo(
            firstNameRef.current,
            { x: -18, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.85, ease: "power3.out" },
            0.22
          );
        }
        if (lastNameRef.current) {
          tl.fromTo(
            lastNameRef.current,
            { x: 18, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.85, ease: "power3.out" },
            0.28
          );
        }

        // Subtle continuous breathing float on inner wrapper
        if (floatRef.current) {
          gsap.to(floatRef.current, {
            y: shortLandscape ? -5 : mobile ? -7 : -10,
            rotation: mobile ? 0.4 : 0.6,
            duration: 3.6,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        }

        // Device-tuned scroll-linked depth separation while curved Works arc rises over Hero
        if (wordRef.current) {
          gsap.to(wordRef.current, {
            yPercent: desktop ? -14 : shortLandscape ? -8 : -10,
            scale: desktop ? 0.96 : 0.97,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }
        if (handRef.current) {
          gsap.to(handRef.current, {
            yPercent: desktop ? 8 : 5,
            scale: desktop ? 0.95 : 0.97,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }
      },
      section
    );

    return () => mm.revert();
  }, []);

  const handlePointerMove: React.PointerEventHandler<HTMLElement> = (e) => {
    if (
      e.pointerType !== "mouse" ||
      !sectionRef.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const rect = sectionRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    if (glowRef.current) {
      glowRef.current.style.setProperty("--hero-gx", `${50 + nx * 18}%`);
      glowRef.current.style.setProperty("--hero-gy", `${48 + ny * 14}%`);
    }
    if (wordRef.current) {
      gsap.to(wordRef.current, {
        x: nx * -16,
        y: ny * -9,
        duration: 0.9,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
    if (handRef.current) {
      gsap.to(handRef.current, {
        x: nx * 20,
        y: ny * 10,
        rotate: nx * 1.8,
        duration: 0.85,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const handlePointerLeave = () => {
    if (wordRef.current) {
      gsap.to(wordRef.current, {
        x: 0,
        y: 0,
        duration: 1.0,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
    if (handRef.current) {
      gsap.to(handRef.current, {
        x: 0,
        y: 0,
        rotate: 0,
        duration: 1.0,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Hero — Portfolio"
      className="sticky top-0 z-10 flex h-[100svh] min-h-[360px] w-full flex-col items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse 75% 70% at 50% 48%, #FF9B32 0%, #FF8500 32%, #FF6500 66%, #E94B00 100%)",
      }}
    >
      {/* Slow automatic warm studio illumination behind the phone & PORTFOLIO */}
      <div
        aria-hidden="true"
        className="lg-hero-ambient pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 52% 48% at 50% 44%, rgba(255,212,138,0.26) 0%, rgba(255,140,40,0.08) 46%, transparent 74%)",
        }}
      />

      {/* Pointer-responsive subtle radial highlight */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 50% at var(--hero-gx, 50%) var(--hero-gy, 48%), rgba(255,195,120,0.28), transparent 68%)",
        }}
      />

      {/* Soft edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_48%,rgba(120,30,0,0.34)_100%)]"
      />

      {/* Distorted PORTFOLIO typography with outlined VIVEK (top-left) & BHATT (bottom-right) */}
      <div
        ref={wordRef}
        className="hero-landscape-word pointer-events-none absolute top-[18svh] inset-x-0 sm:relative sm:top-auto z-10 flex w-full items-center justify-center px-1 sm:px-2 will-change-transform"
      >
        <div className="relative inline-flex w-fit max-w-full items-center justify-center">
          <span
            ref={firstNameRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 sm:-top-1 lg:-top-3 left-[2.5%] sm:left-[3%] -translate-y-full sm:-translate-y-[48%] rounded-xl sm:rounded-2xl px-3.5 py-1.5 sm:px-5 sm:py-2 font-display text-[clamp(1.85rem,4.6vw,4.6rem)] uppercase leading-none tracking-[0.04em] text-transparent select-none will-change-transform"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.05) 100%)",
              backdropFilter: "blur(20px) saturate(140%)",
              WebkitBackdropFilter: "blur(20px) saturate(140%)",
              border: "1px solid rgba(255, 248, 238, 0.42)",
              boxShadow:
                "inset 0 1px 0 rgba(255, 255, 255, 0.48), inset 0 -1px 0 rgba(255, 101, 0, 0.18), 0 16px 36px rgba(95, 24, 0, 0.22)",
              WebkitTextStroke: "clamp(1.15px, 0.14vw, 2px) rgba(255, 250, 242, 0.94)",
            }}
          >
            VIVEK
          </span>

          <DistortedTypography text={PORTFOLIO_DATA.heroWord} />

          <span
            ref={lastNameRef}
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 sm:-bottom-1 lg:-bottom-3 right-[2.5%] sm:right-[3%] translate-y-full sm:translate-y-[48%] rounded-xl sm:rounded-2xl px-3.5 py-1.5 sm:px-5 sm:py-2 font-display text-[clamp(1.85rem,4.6vw,4.6rem)] uppercase leading-none tracking-[0.04em] text-transparent select-none will-change-transform"
            style={{
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.05) 100%)",
              backdropFilter: "blur(20px) saturate(140%)",
              WebkitBackdropFilter: "blur(20px) saturate(140%)",
              border: "1px solid rgba(255, 248, 238, 0.42)",
              boxShadow:
                "inset 0 1px 0 rgba(255, 255, 255, 0.48), inset 0 -1px 0 rgba(255, 101, 0, 0.18), 0 16px 36px rgba(95, 24, 0, 0.22)",
              WebkitTextStroke: "clamp(1.15px, 0.14vw, 2px) rgba(255, 250, 242, 0.94)",
            }}
          >
            BHATT
          </span>
        </div>
      </div>

      {/* Real monochrome human hand holding Deep Blue iPhone 17 Pro backside — large & optically centered */}
      <div
        ref={handRef}
        className="hero-landscape-hand pointer-events-none absolute bottom-0 left-1/2 z-20 flex h-[60svh] min-[390px]:h-[62svh] sm:h-[82svh] lg:h-[84svh] w-[96vw] sm:w-auto max-w-[460px] sm:max-w-none max-h-[880px] -translate-x-1/2 items-end justify-center will-change-transform"
      >
        <div
          ref={floatRef}
          className="flex h-full w-full sm:w-auto items-end justify-center will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={REAR_HAND_SRC}
            alt="Real monochrome hand holding Deep Blue iPhone 17 Pro backside"
            className="h-full w-auto max-w-none translate-x-[4.5%] sm:translate-x-0 object-contain object-bottom drop-shadow-[0_32px_54px_rgba(0,0,0,0.48)]"
          />
        </div>
      </div>
    </section>
  );
}
