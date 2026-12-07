"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";

interface SplitHeadingProps {
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div" | "blockquote";
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  start?: string;
}

/**
 * Headline whose lines rise out of a mask as it scrolls into view —
 * the signature reveal used across the storefront.
 */
export default function SplitHeading({
  as = "h2",
  children,
  className,
  delay = 0,
  stagger = 0.1,
  start = "top 88%",
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);
  const Component = as as ElementType;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.5,
            ease: "expo.out",
            stagger,
            delay,
            scrollTrigger: { trigger: el, start, once: true },
          });
        },
      });
    },
    { scope: ref },
  );

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  );
}
