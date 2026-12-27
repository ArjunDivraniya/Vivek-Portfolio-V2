"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { useGlassSpotlight } from "@/hooks/useGlassSpotlight";
import { soundEngine } from "@/hooks/useSound";
import { cn } from "@/lib/utils";

interface LiquidGlassButtonProps {
  children: ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  variant?: "dark" | "orange";
  reflection?: boolean;
  animatedBorder?: boolean;
  magnetic?: boolean;
  sweepDelay?: string;
  className?: string;
  ariaLabel?: string;
}

/**
 * Reusable luxury liquid glass pill CTA with optional diagonal light sweep,
 * orbiting edge highlight, zero-rerender cursor spotlight, and restrained
 * fine-pointer magnetic micro-pull.
 */
export function LiquidGlassButton({
  children,
  href,
  external = false,
  onClick,
  variant = "orange",
  reflection = true,
  animatedBorder = true,
  magnetic = true,
  sweepDelay = "1.5s",
  className,
  ariaLabel,
}: LiquidGlassButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useGlassSpotlight(ref);

  const handleMove: React.PointerEventHandler<HTMLElement> = (e) => {
    pointer.onPointerMove(e);
    const el = ref.current;
    if (
      !magnetic ||
      !el ||
      e.pointerType !== "mouse" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const r = el.getBoundingClientRect();
    const dx = ((e.clientX - r.left) / r.width - 0.5) * 7;
    const dy = ((e.clientY - r.top) / r.height - 0.5) * 5;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    pointer.onPointerLeave();
    if (ref.current) {
      ref.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  const sharedClass = cn(
    "group lg-surface lg-interactive relative inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-full px-6 py-2.5 font-mono text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#F7F7F5] transition-[transform,background-color,color,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] cursor-pointer",
    variant === "orange"
      ? "lg-surface--orange hover:bg-[#FF6500] hover:text-[#070707]"
      : "lg-surface--dark hover:border-[#FF6500]/55 hover:bg-white/10",
    className
  );

  const inner = (
    <>
      <span aria-hidden="true" className="lg-spotlight" />
      {reflection ? (
        <span
          aria-hidden="true"
          className="lg-sweep"
          style={
            {
              "--sweep-delay": sweepDelay,
              "--sweep-duration": "10s",
            } as CSSProperties
          }
        />
      ) : null}
      {animatedBorder ? (
        <span
          aria-hidden="true"
          className="lg-orbit-border"
          style={{ "--orbit-duration": "9s" } as CSSProperties}
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </>
  );

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="inline-flex transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
    >
      {href ? (
        external ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ariaLabel}
            onClick={() => {
              soundEngine.playClick();
              onClick?.();
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") soundEngine.playHover();
            }}
            className={sharedClass}
          >
            {inner}
          </a>
        ) : (
          <Link
            href={href}
            aria-label={ariaLabel}
            onClick={() => {
              soundEngine.playClick();
              onClick?.();
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") soundEngine.playHover();
            }}
            className={sharedClass}
          >
            {inner}
          </Link>
        )
      ) : (
        <button
          type="button"
          aria-label={ariaLabel}
          onClick={() => {
            soundEngine.playClick();
            onClick?.();
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") soundEngine.playHover();
          }}
          className={sharedClass}
        >
          {inner}
        </button>
      )}
    </div>
  );
}
