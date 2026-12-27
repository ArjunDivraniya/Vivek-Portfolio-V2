"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { soundEngine } from "@/hooks/useSound";
import { cn } from "@/lib/utils";

interface SoundToggleProps {
  variant?: "hero" | "nav" | "compact";
  className?: string;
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
          "inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.2em] backdrop-blur-md transition-all duration-300 cursor-pointer",
          enabled
            ? "border-[#080808]/40 bg-[#080808] text-[#FFFFFF]"
            : "border-[#080808]/35 bg-[#080808]/14 text-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]",
          className
        )}
      >
        {enabled ? (
          <Volume2 className="h-3.5 w-3.5 text-[#FF8500]" />
        ) : (
          <VolumeX className="h-3.5 w-3.5" />
        )}
        <span>{enabled ? "SFX ON" : "TAP FOR SOUND"}</span>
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
          "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-300 cursor-pointer",
          enabled
            ? "border-[#FF6500]/65 bg-[#FF6500]/20 text-[#FF8500]"
            : "border-white/20 bg-white/5 text-white/80 hover:border-white/40",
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
        "inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300 cursor-pointer",
        enabled
          ? "border-[#FF6500]/60 bg-[#FF6500]/16 text-[#FFFFFF]"
          : "border-white/22 bg-white/5 text-white/75 hover:border-white/45 hover:text-white",
        className
      )}
    >
      {enabled ? (
        <Volume2 className="h-3 w-3 text-[#FF8500]" />
      ) : (
        <VolumeX className="h-3 w-3" />
      )}
      <span>{enabled ? "SFX ON" : "SFX OFF"}</span>
    </button>
  );
}
