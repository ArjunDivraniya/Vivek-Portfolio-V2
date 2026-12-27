import { Navigation } from "@/components/layout/Navigation";
import { SmoothScroll } from "@/components/effects/SmoothScroll";
import { NoiseOverlay } from "@/components/effects/NoiseOverlay";
import { BackgroundTransition } from "@/components/effects/BackgroundTransition";
import { Hero } from "@/components/sections/Hero";
import { Works } from "@/components/sections/Works";
import { ExpertiseSection } from "@/components/expertise/ExpertiseSection";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <SmoothScroll>
      <NoiseOverlay />
      <Navigation />
      <main>
        <Hero />
        <Works />
        <ExpertiseSection />
        <BackgroundTransition>
          <About />
          <Contact />
        </BackgroundTransition>
      </main>
    </SmoothScroll>
  );
}
