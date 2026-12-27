import { ArrowUpRight, MessageCircle } from "lucide-react";
import { AmbientGlow } from "@/components/effects/AmbientGlow";
import { LiquidGlassButton } from "@/components/glass/LiquidGlassButton";
import {
  getCategoryWhatsAppUrl,
  type CategoryConfig,
} from "@/data/categories";

export function CategoryEnquiry({ category }: { category: CategoryConfig }) {
  const waUrl = getCategoryWhatsAppUrl(category);

  return (
    <section className="relative mx-auto w-[92vw] max-w-[1680px] overflow-hidden py-20 sm:py-28 border-t border-white/10 text-center">
      <AmbientGlow mood={category.mood} intensity="low" />
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FF8500]">
          Enquiry · {category.title}
        </span>

        <h2 className="font-display text-[clamp(2.5rem,8.5vw,7.4rem)] uppercase leading-[0.88] tracking-[-0.02em]">
          <span className="block text-[#F7F7F5]">
            {category.ctaHeadingLine1}
          </span>
          <span className="block text-[#FF6500]">
            {category.ctaHeadingLine2}
          </span>
        </h2>

        <div className="mt-4">
          <LiquidGlassButton
            href={waUrl}
            external
            variant="orange"
            magnetic
            reflection
            animatedBorder
            className="min-h-[50px] px-8 py-3.5"
          >
            <MessageCircle className="h-4 w-4" />
            <span>ENQUIRE ON WHATSAPP</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </LiquidGlassButton>
        </div>
      </div>
    </section>
  );
}
