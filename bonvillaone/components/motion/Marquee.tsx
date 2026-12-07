"use client";

import { Fragment, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

interface MarqueeProps {
  items: string[];
  className?: string;
  itemClassName?: string;
  separator?: ReactNode;
  /** Seconds for one full loop at rest */
  duration?: number;
}

/**
 * Endless ribbon of text. Scrolling speeds it up and flips its direction
 * with the scroll, then it eases back to its resting drift.
 */
export default function Marquee({
  items,
  className,
  itemClassName,
  separator = <span className="mx-[0.45em] text-[0.4em] align-middle">✦</span>,
  duration = 38,
}: MarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || prefersReducedMotion()) return;

      const loop = gsap.to(track, {
        xPercent: -50,
        ease: "none",
        duration,
        repeat: -1,
      });
      // Start far into the loop so it has room to run backwards too
      loop.totalTime(loop.duration() * 200);

      ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate(self) {
          const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 220);
          if (Math.abs(v) < 1) return;
          gsap.to(loop, { timeScale: v, duration: 0.25, overwrite: true });
          gsap.to(loop, {
            timeScale: v > 0 ? 1 : -1,
            duration: 1.6,
            delay: 0.25,
            ease: "power2.out",
          });
        },
      });
    },
    { scope: ref },
  );

  const run = (copy: number) => (
    <div
      key={copy}
      aria-hidden={copy > 0}
      className="flex shrink-0 items-center whitespace-nowrap"
    >
      {items.map((item, i) => (
        <Fragment key={i}>
          <span className={itemClassName}>{item}</span>
          {separator}
        </Fragment>
      ))}
    </div>
  );

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <div ref={trackRef} className="flex w-max will-change-transform">
        {run(0)}
        {run(1)}
      </div>
    </div>
  );
}
