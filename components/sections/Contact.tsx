"use client";

import { ArrowUpRight } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { soundEngine } from "@/hooks/useSound";
import { MinimalFooter } from "@/components/layout/MinimalFooter";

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

        {/* Four horizontal contact cards with dark hover inversion */}
        <div className="mt-12 sm:mt-16 lg:mt-20 grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {PORTFOLIO_DATA.contact.cards.map((card) => (
            <a
              key={card.id}
              href={card.href}
              target={card.external ? "_blank" : undefined}
              rel={card.external ? "noopener noreferrer" : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") soundEngine.playHover();
              }}
              onClick={() => soundEngine.playClick()}
              className="group relative flex min-h-[144px] sm:min-h-[156px] flex-col justify-between rounded-[6px] border border-black/14 bg-white/30 p-5 sm:p-6 backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#080808] hover:bg-[#080808] hover:text-white cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-[#555555] transition-colors duration-300 group-hover:text-[#FF8500]">
                  {card.label}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#080808]/60 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF6500]" />
              </div>

              <div className="min-w-0">
                <p className="font-sans text-[clamp(1.05rem,1.4vw,1.25rem)] font-semibold tracking-tight text-[#080808] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-white">
                  {card.value}
                </p>
                <p className="mt-1 font-sans text-xs text-[#555555] [overflow-wrap:anywhere] transition-colors duration-300 group-hover:text-white/65">
                  {card.sub}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* Minimal footer placed cleanly inside Contact */}
        <MinimalFooter />
      </div>
    </section>
  );
}
