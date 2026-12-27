import { cn } from "@/lib/utils";

interface AmbientGlowProps {
  mood?: "orange" | "warm" | "luxury" | "bold" | "dynamic" | "social" | "technical";
  intensity?: "low" | "medium";
  className?: string;
}

const MOOD_COLORS: Record<NonNullable<AmbientGlowProps["mood"]>, [string, string]> = {
  orange: ["rgba(255,101,0,0.16)", "rgba(255,145,55,0.09)"],
  warm: ["rgba(255,135,45,0.16)", "rgba(255,195,120,0.09)"],
  luxury: ["rgba(255,220,165,0.12)", "rgba(255,133,0,0.08)"],
  bold: ["rgba(255,101,0,0.18)", "rgba(255,80,0,0.07)"],
  dynamic: ["rgba(255,120,25,0.16)", "rgba(255,255,255,0.06)"],
  social: ["rgba(255,115,0,0.17)", "rgba(255,175,90,0.09)"],
  technical: ["rgba(255,101,0,0.14)", "rgba(180,210,255,0.05)"],
};

/**
 * Pure GPU-composited slow ambient light orbs (transform + opacity only — zero animated blur).
 */
export function AmbientGlow({
  mood = "orange",
  intensity = "low",
  className,
}: AmbientGlowProps) {
  const [primary, secondary] = MOOD_COLORS[mood];
  const opacityClass = intensity === "medium" ? "opacity-100" : "opacity-75";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        opacityClass,
        className
      )}
    >
      <div
        className="lg-ambient-a absolute -top-[18%] -left-[12%] h-[65%] w-[62%] rounded-full"
        style={{
          background: `radial-gradient(ellipse at center, ${primary} 0%, transparent 68%)`,
        }}
      />
      <div
        className="lg-ambient-b absolute -bottom-[20%] -right-[10%] h-[60%] w-[58%] rounded-full"
        style={{
          background: `radial-gradient(ellipse at center, ${secondary} 0%, transparent 70%)`,
        }}
      />
    </div>
  );
}
