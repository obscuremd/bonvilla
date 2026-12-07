"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";

interface ScrubTextProps {
  as?: "p" | "h2" | "h3" | "blockquote" | "div";
  children: ReactNode;
  className?: string;
}

/**
 * Statement text that brightens word by word, tied to the scroll position.
 */
export default function ScrubText({
  as = "p",
  children,
  className,
}: ScrubTextProps) {
  const ref = useRef<HTMLElement>(null);
  const Component = as as ElementType;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      SplitText.create(el, {
        type: "words",
        autoSplit: true,
        onSplit(self) {
          return gsap.fromTo(
            self.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.08,
              scrollTrigger: {
                trigger: el,
                start: "top 82%",
                end: "bottom 48%",
                scrub: 0.6,
              },
            },
          );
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
