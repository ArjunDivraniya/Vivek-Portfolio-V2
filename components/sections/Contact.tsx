"use client";

import { useRef, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { useGlassSpotlight } from "@/hooks/useGlassSpotlight";
import { soundEngine } from "@/hooks/useSound";
import { MinimalFooter } from "@/components/layout/MinimalFooter";

function ContactGlassCard({
  card,
  delay,
}: {
  card: (typeof PORTFOLIO_DATA.contact.cards)[number];
  delay: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const pointer = useGlassSpotlight(ref);

  return (
    <a
      ref={ref}
      href={card.href}
      target={card.external ? "_blank" : undefined}
      rel={card.external ? "noopener noreferrer" : undefined}
      onPointerMove={pointer.onPointerMove}
      onPointerLeave={pointer.onPointerLeave}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") soundEngine.playHover();
      }}
      onClick={() => soundEngine.playClick()}
      className="group lg-surface lg-surface--light lg-interactive relative flex min-h-[144px] sm:min-h-[156px] flex-col justify-between rounded-[14px] p-5 sm:p-6 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#FF6500]/55 hover:bg-[#0B0B0D] hover:text-white cursor-pointer"
    >
      {/* Subtle staggered diagonal light reflection */}
      <span
        aria-hidden="true"
        className="lg-sweep lg-sweep--light group-hover:opacity-0 transition-opacity duration-300"
        style={
          {
            "--sweep-delay": delay,
            "--sweep-duration": "14s",
          } as CSSProperties
        }
      />
      {/* Interactive cursor spotlight glowing softly inside card on dark hover inversion */}
      <span aria-hidden="true" className="lg-spotlight" />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-[#555555] transition-colors duration-300 group-hover:text-[#FF8500]">
          {card.label}
        </span>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#080808]/60 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF6500]" />
      </div>

      <div className="relative z-10 min-w-0">
        <p className="font-sans text-[clamp(1.05rem,1.4vw,1.25rem)] font-semibold tracking-tight text-[#080808] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-white">
          {card.value}
        </p>
        <p className="mt-1 font-sans text-xs text-[#555555] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-white/65">
          {card.sub}
        </p>
      </div>
    </a>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      aria-label="Contact Vivek Bhatt"
      className="relative z-30 flex min-h-[92svh] w-full flex-col justify-between pt-24 sm:pt-32 lg:pt-36 text-[#080808]"
      style={{
        paddingBottom: "max(2.5rem, calc(env(safe-area-inset-bottom, 0px) + 1.5rem))",
      }}
    >
      <div className="mx-auto w-full max-w-[1440px] px-[var(--page-padding)] flex-1 flex flex-col justify-center">
        {/* Oversized two-line condensed headline left-aligned */}
        <h2 className="font-display text-[clamp(2.8rem,11vw,9.4rem)] uppercase leading-[0.87] tracking-[-0.02em] text-[#080808]">
          <span className="block">{PORTFOLIO_DATA.contact.headlineLine1}</span>
          <span className="block">{PORTFOLIO_DATA.contact.headlineLine2}</span>
        </h2>

        {/* Four staggered light-glass contact cards with dark-glass spotlight hover */}
        <div className="mt-12 sm:mt-16 lg:mt-20 grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {PORTFOLIO_DATA.contact.cards.map((card, i) => (
            <ContactGlassCard
              key={card.id}
              card={card}
              delay={`${i * 2.6}s`}
            />
          ))}
        </div>

        {/* Minimal footer placed cleanly inside Contact */}
        <MinimalFooter />
      </div>
    </section>
  );
}
