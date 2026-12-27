"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useGlassSpotlight } from "@/hooks/useGlassSpotlight";
import { cn } from "@/lib/utils";

interface GlassSurfaceProps {
  children: ReactNode;
  variant?: "dark" | "light" | "orange";
  spotlight?: boolean;
  reflection?: boolean;
  animatedBorder?: boolean;
  sweepDelay?: string;
  sweepDuration?: string;
  orbitDuration?: string;
  className?: string;
  style?: CSSProperties;
}

export function GlassSurface({
  children,
  variant = "dark",
  spotlight = false,
  reflection = false,
  animatedBorder = false,
  sweepDelay = "0s",
  sweepDuration = "11s",
  orbitDuration = "10s",
  className,
  style,
}: GlassSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useGlassSpotlight(ref);

  const variantClass =
    variant === "light"
      ? "lg-surface--light"
      : variant === "orange"
        ? "lg-surface--orange"
        : "lg-surface--dark";

  return (
    <div
      ref={ref}
      onPointerMove={spotlight ? pointer.onPointerMove : undefined}
      onPointerLeave={spotlight ? pointer.onPointerLeave : undefined}
      className={cn(
        "lg-surface lg-interactive",
        variantClass,
        className
      )}
      style={style}
    >
      {spotlight ? <div aria-hidden="true" className="lg-spotlight" /> : null}
      {reflection ? (
        <div
          aria-hidden="true"
          className={cn("lg-sweep", variant === "light" && "lg-sweep--light")}
          style={
            {
              "--sweep-delay": sweepDelay,
              "--sweep-duration": sweepDuration,
            } as CSSProperties
          }
        />
      ) : null}
      {animatedBorder ? (
        <div
          aria-hidden="true"
          className="lg-orbit-border"
          style={{ "--orbit-duration": orbitDuration } as CSSProperties}
        />
      ) : null}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
