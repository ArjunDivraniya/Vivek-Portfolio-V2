import { ArrowUpRight, MessageCircle } from "lucide-react";
import {
  getCategoryWhatsAppUrl,
  type CategoryConfig,
} from "@/data/categories";

export function CategoryEnquiry({ category }: { category: CategoryConfig }) {
  const waUrl = getCategoryWhatsAppUrl(category);

  return (
    <section className="mx-auto w-[92vw] max-w-[1680px] py-20 sm:py-28 border-t border-white/10 text-center">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6">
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

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[48px] items-center gap-3 rounded-full border border-[#FF8500]/60 bg-[#FF6500] px-7 sm:px-8 py-3.5 sm:py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#070707] shadow-[0_0_36px_rgba(255,101,0,0.28)] transition-all duration-300 hover:bg-[#FF8500] hover:scale-[1.03]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>ENQUIRE ON WHATSAPP</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
