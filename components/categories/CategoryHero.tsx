"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AmbientGlow } from "@/components/effects/AmbientGlow";
import type { CategoryConfig } from "@/data/categories";

export function CategoryHero({
  category,
  projectCount,
}: {
  category: CategoryConfig;
  projectCount: number;
}) {
  const words = category.title.split(" ");
  const firstWord = words[0];
  const restWords = words.slice(1).join(" ");

  return (
    <section
      className="relative flex min-h-[72svh] w-full flex-col justify-between overflow-hidden bg-[#070707] pb-12 sm:pb-14 text-[#F7F7F5]"
      style={{
        paddingTop: "max(4.5rem, calc(env(safe-area-inset-top, 0px) + 2.5rem))",
      }}
    >
      {/* Blurred cinematic backdrop keeping authentic original tones */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src={category.poster}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover scale-110 opacity-24 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070707]/82 via-[#070707]/72 to-[#070707]" />
        <AmbientGlow mood={category.mood} intensity="medium" />
      </div>

      {/* Top Navigation */}
      <div className="relative z-10 mx-auto flex w-[92vw] max-w-[1680px] items-center justify-between gap-4">
        <Link
          href="/#expertise"
          className="lg-surface lg-surface--dark inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F7F7F5] hover:border-[#FF6500]/60 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#FF6500]" />
          <span>Back to Expertise</span>
        </Link>

        <span className="lg-surface lg-surface--orange rounded-full px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#FFAA65]">
          {category.number} / 06
        </span>
      </div>

      {/* Center Editorial Grid */}
      <div className="relative z-10 mx-auto my-auto grid w-[92vw] max-w-[1680px] grid-cols-1 lg:grid-cols-12 gap-10 items-center py-10">
        <div className="lg:col-span-8 flex flex-col gap-5">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.26em] text-[#FF8500]">
            {String(projectCount).padStart(2, "0")}{" "}
            {projectCount === 1 ? "PROJECT" : "PROJECTS"} ·{" "}
            {category.subtitle.toUpperCase()}
          </span>

          <h1 className="font-display text-[clamp(2.55rem,10vw,8.6rem)] uppercase leading-[0.88] tracking-[-0.02em]">
            <span className="block text-[#F7F7F5]">{firstWord}</span>
            {restWords ? (
              <span className="block text-[#FF6500]">{restWords}.</span>
            ) : null}
          </h1>

          <p className="max-w-xl font-sans text-base sm:text-lg leading-relaxed text-[#A3A3A3]">
            {category.description}
          </p>

          <ul className="flex flex-wrap gap-2 pt-2">
            {category.services.map((s) => (
              <li
                key={s}
                className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#F7F7F5]/88"
              >
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="relative aspect-[9/16] h-[420px] w-auto overflow-hidden rounded-2xl border border-[#FF6500]/40 bg-[#101010] shadow-[0_32px_80px_rgba(0,0,0,0.75)]">
            <Image
              src={category.poster}
              alt={category.title}
              fill
              priority
              sizes="280px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
