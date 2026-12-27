import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { CategoryConfig } from "@/data/categories";

export function NextCategory({ next }: { next: CategoryConfig }) {
  return (
    <section className="w-full border-t border-white/10 bg-[#0A0A0A]">
      <Link
        href={`/work/${next.slug}`}
        className="group relative flex min-h-[280px] sm:min-h-[340px] w-full flex-col justify-between overflow-hidden px-[4vw] py-12 text-[#F7F7F5]"
      >
        <Image
          src={next.poster}
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-22 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:opacity-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/68 to-[#070707]/85"
        />

        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.24em]">
          <span className="text-[#FF8500]">NEXT CATEGORY</span>
          <span className="text-[#A3A3A3]">{next.number} / 06</span>
        </div>

        <div className="relative z-10 flex items-end justify-between gap-6">
          <h2 className="font-display text-[clamp(2.2rem,8.2vw,7.4rem)] uppercase leading-[0.88] tracking-[-0.02em] text-[#F7F7F5] transition-colors duration-300 group-hover:text-[#FF6500]">
            {next.title}.
          </h2>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-all duration-300 group-hover:border-[#FF6500] group-hover:bg-[#FF6500] group-hover:text-[#070707]">
            <ArrowUpRight className="h-6 w-6 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>

      <div
        aria-hidden="true"
        className="lg-hairline-glow"
        style={
          {
            "--line-duration": "12s",
            "--line-delay": "1s",
          } as React.CSSProperties
        }
      />
      <div
        className="flex items-center justify-between px-[4vw] pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#777777]"
        style={{
          paddingBottom: "max(1.25rem, calc(env(safe-area-inset-bottom, 0px) + 0.75rem))",
        }}
      >
        <Link
          href="/#expertise"
          className="inline-flex items-center gap-2 hover:text-[#FF8500] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Expertise</span>
        </Link>
        <span>Vivek Bhatt</span>
      </div>
    </section>
  );
}
