"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { soundEngine } from "@/hooks/useSound";
import { cn } from "@/lib/utils";

interface SoundToggleProps {
  variant?: "hero" | "nav" | "compact";
  className?: string;
}

function Waveform({ active, light }: { active: boolean; light?: boolean }) {
  const barColor = active
    ? "bg-[#FF8500]"
    : light
      ? "bg-current opacity-55"
      : "bg-white/45";

  return (
    <span aria-hidden="true" className="inline-flex h-3 items-end gap-[2px]">
      {[0, 0.22, 0.44].map((delay, i) => (
        <span
          key={i}
          className={cn(
            "w-[2px] rounded-full transition-all duration-300",
            barColor,
            active ? "h-full lg-wave-active" : "h-[4px]"
          )}
          style={active ? { animationDelay: `${delay}s` } : undefined}
        />
      ))}
    </span>
  );
}

export function SoundToggle({ variant = "nav", className }: SoundToggleProps) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() =>
      setEnabled(soundEngine.isEnabled())
    );
    const unsub = soundEngine.subscribe(setEnabled);
    return () => {
      window.cancelAnimationFrame(raf);
      unsub();
    };
  }, []);

  if (variant === "hero") {
    return (
      <button
        type="button"
        onClick={() => soundEngine.toggle()}
        aria-pressed={enabled}
        aria-label={enabled ? "Mute sound effects" : "Enable sound effects"}
        className={cn(
          "lg-interactive relative inline-flex min-h-[42px] items-center gap-2.5 overflow-hidden rounded-full border px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.2em] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] active:scale-[0.96] cursor-pointer",
          enabled
            ? "border-[#FF8500]/55 bg-[#080808]/88 text-[#FFFFFF] shadow-[0_10px_28px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.18)]"
            : "border-[#080808]/35 bg-[#080808]/16 text-[#080808] shadow-[0_8px_24px_rgba(120,30,0,0.16),inset_0_1px_0_rgba(255,255,255,0.38)] hover:bg-[#080808]/88 hover:text-[#FFFFFF]",
          className
        )}
        style={{
          backdropFilter: "blur(var(--glass-blur-md)) saturate(145%)",
          WebkitBackdropFilter: "blur(var(--glass-blur-md)) saturate(145%)",
        }}
      >
        <span
          aria-hidden="true"
          className="lg-sweep"
          style={
            {
              "--sweep-duration": "11s",
              "--sweep-delay": "3s",
            } as CSSProperties
          }
        />
        <span
          aria-hidden="true"
          className="lg-orbit-border"
          style={{ "--orbit-duration": "10s" } as CSSProperties}
        />
        <span className="relative z-10 inline-flex items-center gap-2">
          <Waveform active={enabled} light={!enabled} />
          <span>{enabled ? "SFX ON" : "TAP FOR SOUND"}</span>
        </span>
      </button>
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => soundEngine.toggle()}
        aria-pressed={enabled}
        aria-label={enabled ? "Turn sound effects off" : "Turn sound effects on"}
        className={cn(
          "relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border transition-all duration-300 active:scale-[0.95] cursor-pointer",
          enabled
            ? "border-[#FF6500]/65 bg-[#FF6500]/20 text-[#FF8500]"
            : "border-white/20 bg-white/6 text-white/80 hover:border-white/40",
          className
        )}
      >
        {enabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => soundEngine.toggle()}
      onMouseEnter={() => soundEngine.playHover()}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn sound effects off" : "Turn sound effects on"}
      className={cn(
        "lg-interactive relative inline-flex min-h-[36px] items-center gap-2 overflow-hidden rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-all duration-300 hover:scale-[1.03] active:scale-[0.96] cursor-pointer",
        enabled
          ? "border-[#FF6500]/60 bg-[#FF6500]/18 text-[#FFFFFF] shadow-[inset_0_1px_0_rgba(255,200,150,0.28)]"
          : "border-white/20 bg-white/6 text-white/75 hover:border-white/45 hover:text-white",
        className
      )}
    >
      {enabled ? (
        <span
          aria-hidden="true"
          className="lg-orbit-border"
          style={{ "--orbit-duration": "8s" } as CSSProperties}
        />
      ) : null}
      <span className="relative z-10 inline-flex items-center gap-2">
        <Waveform active={enabled} />
        <span>{enabled ? "SFX ON" : "SFX OFF"}</span>
      </span>
    </button>
  );
}
