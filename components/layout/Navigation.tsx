"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { soundEngine } from "@/hooks/useSound";
import { useScrollLock } from "@/hooks/useScrollLock";
import { SoundToggle } from "./SoundToggle";
import { cn } from "@/lib/utils";

type SectionId = "hero" | "works" | "expertise" | "about" | "contact";

const NAV_ITEMS: { id: SectionId; index: string; label: string }[] = [
  { id: "works", index: "01", label: "WORKS" },
  { id: "expertise", index: "02", label: "EXPERTISE" },
  { id: "about", index: "03", label: "ABOUT" },
  { id: "contact", index: "04", label: "CONTACT" },
];

export function Navigation() {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<SectionId>("works");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useScrollLock(menuOpen);

  useEffect(() => {
    const updateNav = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      setVisible(y > vh * 0.42);

      const contactEl = document.getElementById("contact");
      const aboutEl = document.getElementById("about");
      const expertiseEl = document.getElementById("expertise");
      const worksEl = document.getElementById("works");

      if (contactEl && contactEl.getBoundingClientRect().top <= vh * 0.45) {
        setActive("contact");
      } else if (aboutEl && aboutEl.getBoundingClientRect().top <= vh * 0.48) {
        setActive("about");
      } else if (expertiseEl && expertiseEl.getBoundingClientRect().top <= vh * 0.48) {
        setActive("expertise");
      } else if (worksEl && worksEl.getBoundingClientRect().top <= vh * 0.5) {
        setActive("works");
      } else {
        setActive("hero");
      }
    };

    window.addEventListener("scroll", updateNav, { passive: true });
    updateNav();
    return () => window.removeEventListener("scroll", updateNav);
  }, []);

  // Accessible Escape key + focus management for mobile menu overlay
  useEffect(() => {
    if (!menuOpen) return;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const scrollTo = (id: SectionId) => {
    soundEngine.playClick();
    setMenuOpen(false);
    const el = document.getElementById(id);
    const win = window as unknown as {
      __lenis?: { scrollTo: (target: HTMLElement | number, opts?: { duration?: number }) => void };
    };
    if (id === "hero") {
      if (win.__lenis) win.__lenis.scrollTo(0, { duration: 1.05 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!el) return;
    if (win.__lenis) win.__lenis.scrollTo(el, { duration: 1.05 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Hero-only top-right sound pill respecting safe-area insets */}
      <div
        className={cn(
          "fixed z-40 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          visible
            ? "pointer-events-none opacity-0 -translate-y-3"
            : "opacity-100 translate-y-0"
        )}
        style={{
          top: "max(1.25rem, calc(env(safe-area-inset-top, 0px) + 0.75rem))",
          right: "max(1.25rem, calc(env(safe-area-inset-right, 0px) + 0.75rem))",
        }}
      >
        <SoundToggle variant="hero" />
      </div>

      {/* Fixed full-width dark translucent glass navbar revealed upon leaving Hero */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 w-full overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          visible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-full opacity-0"
        )}
        style={{
          paddingTop: "env(safe-area-inset-top, 0px)",
          background:
            "linear-gradient(180deg, rgba(16, 16, 18, 0.8) 0%, rgba(8, 8, 10, 0.72) 100%)",
          backdropFilter: "blur(var(--glass-blur-md)) saturate(145%)",
          WebkitBackdropFilter: "blur(var(--glass-blur-md)) saturate(145%)",
          boxShadow:
            "0 8px 32px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
        }}
      >
        {/* Ultra-subtle automatic diagonal studio reflection across navbar */}
        <div
          aria-hidden="true"
          className="lg-sweep opacity-55"
          style={
            {
              "--sweep-duration": "13s",
              "--sweep-delay": "2.5s",
            } as React.CSSProperties
          }
        />

        <nav
          aria-label="Primary navigation"
          className="relative z-10 mx-auto flex h-[var(--nav-height)] w-full max-w-[1800px] items-center justify-between"
          style={{
            paddingLeft: "max(1rem, env(safe-area-inset-left, 0px))",
            paddingRight: "max(1rem, env(safe-area-inset-right, 0px))",
          }}
        >
          <button
            type="button"
            onClick={() => scrollTo("hero")}
            onMouseEnter={() => soundEngine.playHover()}
            className="min-h-[44px] flex items-center font-sans text-[13px] sm:text-sm font-medium tracking-[0.02em] text-white hover:text-[#FF8500] transition-colors cursor-pointer"
          >
            {PORTFOLIO_DATA.wordmark}
          </button>

          {/* Tablet & Desktop links (768px+) */}
          <div className="hidden md:flex items-center gap-5 lg:gap-7">
            <ul className="flex items-center gap-5 lg:gap-6">
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollTo(item.id)}
                      onMouseEnter={() => soundEngine.playHover()}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "relative min-h-[40px] flex items-center font-sans text-[10.5px] lg:text-[11px] font-medium uppercase tracking-[0.18em] lg:tracking-[0.2em] transition-colors cursor-pointer",
                        isActive
                          ? "text-[#FF6500]"
                          : "text-white/75 hover:text-white"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-1.5 h-px bg-[#FF6500]"
                        />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>

            <SoundToggle variant="nav" />
          </div>

          {/* Mobile compact controls (< 768px): zero horizontal crowding even at 320px */}
          <div className="flex md:hidden items-center gap-2">
            <SoundToggle variant="compact" />
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMenuOpen(true);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-overlay"
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:border-[#FF6500]/60 cursor-pointer"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </nav>

        {/* Subtle travelling orange hairline highlight along bottom edge */}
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
      </header>

      {/* Fullscreen Dark Frosted Glass Mobile Navigation Overlay */}
      <div
        id="mobile-nav-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!menuOpen}
        className={cn(
          "fixed inset-0 z-[75] flex flex-col justify-between bg-[#070707]/95 backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden",
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        style={{
          height: "100dvh",
          paddingTop: "max(1.25rem, calc(env(safe-area-inset-top, 0px) + 0.75rem))",
          paddingBottom: "max(1.75rem, calc(env(safe-area-inset-bottom, 0px) + 1rem))",
          paddingLeft: "max(1.5rem, env(safe-area-inset-left, 0px))",
          paddingRight: "max(1.5rem, env(safe-area-inset-right, 0px))",
        }}
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollTo("hero")}
            className="min-h-[44px] font-sans text-sm font-medium tracking-[0.02em] text-white"
          >
            {PORTFOLIO_DATA.wordmark}
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMenuOpen(false);
              menuBtnRef.current?.focus();
            }}
            aria-label="Close navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#FF6500]/50 bg-[#FF6500]/16 text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="flex flex-col gap-3">
          {NAV_ITEMS.map((item, idx) => {
            const isActive = active === item.id;
            return (
              <li
                key={item.id}
                className="transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  transitionDelay: menuOpen ? `${idx * 55 + 60}ms` : "0ms",
                  transform: menuOpen ? "translateY(0)" : "translateY(22px)",
                  opacity: menuOpen ? 1 : 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex w-full items-baseline gap-4 border-b border-white/10 py-3 text-left transition-colors cursor-pointer",
                    isActive ? "text-[#FF6500]" : "text-[#F7F7F5]"
                  )}
                >
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF8500]">
                    {item.index}
                  </span>
                  <span className="font-display text-[clamp(2.4rem,11vw,3.8rem)] uppercase leading-[0.9] tracking-[-0.015em]">
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#777777]">
              {PORTFOLIO_DATA.roleLine}
            </span>
            <a
              href="https://www.instagram.com/v_b_vlog/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#FF8500]"
            >
              @v_b_vlog
            </a>
          </div>
          <SoundToggle variant="nav" />
        </div>
      </div>
    </>
  );
}
