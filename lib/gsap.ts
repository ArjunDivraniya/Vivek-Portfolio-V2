"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
import { Observer } from "gsap/Observer";

let registered = false;

export function registerGsapPlugins() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText, Observer);
  gsap.defaults({
    ease: "power3.out",
    duration: 0.85,
  });
  registered = true;
}

export { gsap, ScrollTrigger, Flip, SplitText, Observer };

