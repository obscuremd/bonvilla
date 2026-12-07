"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

type Tag = "div" | "section" | "ul" | "ol" | "li" | "article" | "p" | "span" | "header" | "footer";

interface RevealProps {
  as?: Tag;
  children: ReactNode;
  className?: string;
  /** Distance travelled, in px */
  y?: number;
  delay?: number;
  /** Delay between children marked `data-reveal` */
  stagger?: number;
  /** ScrollTrigger start, e.g. "top 85%" */
  start?: string;
  id?: string;
}

/**
 * Fades and lifts content into place the first time it scrolls into view.
 * Children with a `data-reveal` attribute animate one after another;
 * otherwise the wrapper itself animates.
 */
export default function Reveal({
  as = "div",
  children,
  className,
  y = 48,
  delay = 0,
  stagger = 0.09,
  start = "top 88%",
  id,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const Component = as as ElementType;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
      gsap.from(items.length ? items : el, {
        y,
        autoAlpha: 0,
        duration: 1.4,
        ease: "expo.out",
        delay,
        stagger,
        scrollTrigger: { trigger: el, start, once: true },
      });
    },
    { scope: ref },
  );

  return (
    <Component ref={ref} className={className} id={id}>
      {children}
    </Component>
  );
}
