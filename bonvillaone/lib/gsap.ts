"use client";

// One place to register GSAP plugins so every component shares them.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.2 });
  // Mobile address-bar show/hide shouldn't re-run every trigger
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** House easings, mirrored as CSS vars in globals.css */
export const EASE = {
  out: "expo.out",
  inOut: "power4.inOut",
  soft: "power3.out",
} as const;

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
