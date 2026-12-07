"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/**
 * Counts the number inside a label like "12k+", "98%" or "2,400+" up from
 * zero when it scrolls into view. Text without a number is left alone.
 */
export default function Counter({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const match = value.match(/^(\D*)([\d,.]+)(.*)$/);
      if (!el || !match || prefersReducedMotion()) return;
      const [, prefix, raw, suffix] = match;
      const target = parseFloat(raw.replace(/,/g, ""));
      const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
      const grouped = raw.includes(",");
      const state = { n: 0 };
      const format = (n: number) => {
        const fixed = n.toFixed(decimals);
        return grouped ? Number(fixed).toLocaleString("en-US") : fixed;
      };
      gsap.to(state, {
        n: target,
        duration: 2.2,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onStart: () => {
          el.textContent = prefix + format(0) + suffix;
        },
        onUpdate: () => {
          el.textContent = prefix + format(state.n) + suffix;
        },
      });
    },
    { scope: ref, dependencies: [value] },
  );

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
