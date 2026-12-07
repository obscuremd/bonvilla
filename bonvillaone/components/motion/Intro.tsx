"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const LOGO_MASK = 'url("/logo/BON%206.png") center / contain no-repeat';

/** Fires `cb` once the opening curtain has started lifting (or right away if it isn't playing). */
export function whenIntroDone(cb: () => void) {
  if (document.documentElement.dataset.intro !== "play") {
    cb();
    return () => {};
  }
  window.addEventListener("bon:intro-done", cb, { once: true });
  return () => window.removeEventListener("bon:intro-done", cb);
}

/**
 * Loader shown on the first visit of a session: the wordmark fades up while a
 * hairline and a percentage count to 100, then the curtain lifts away.
 * A script in <head> decides whether it plays, before first paint.
 */
export default function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = document.documentElement;
      const el = ref.current;
      if (!el || root.dataset.intro !== "play") return;

      document.body.style.overflow = "hidden";
      const count = el.querySelector<HTMLElement>("[data-intro-count]");
      const progress = { v: 0 };

      gsap
        .timeline({
          onComplete: () => {
            root.dataset.intro = "done";
            document.body.style.removeProperty("overflow");
          },
        })
        .from("[data-intro-logo]", {
          autoAlpha: 0,
          yPercent: 40,
          filter: "blur(8px)",
          duration: 1.6,
          ease: "expo.out",
        })
        .from("[data-intro-meta]", { autoAlpha: 0, duration: 1, ease: "power2.out" }, 0.2)
        .to(
          progress,
          {
            v: 100,
            duration: 2,
            ease: "power3.inOut",
            onUpdate: () => {
              if (count) count.textContent = String(Math.round(progress.v));
            },
          },
          0.1,
        )
        .fromTo(
          "[data-intro-line]",
          { scaleX: 0 },
          { scaleX: 1, duration: 2, ease: "power3.inOut" },
          0.1,
        )
        .to(
          ["[data-intro-logo]", "[data-intro-meta]"],
          { autoAlpha: 0, y: -16, duration: 0.6, ease: "power2.in" },
          "+=0.15",
        )
        .add(() => {
          window.dispatchEvent(new Event("bon:intro-done"));
        }, "-=0.2")
        .to(
          el,
          { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "expo.inOut" },
          "-=0.25",
        );
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="intro-curtain" aria-hidden>
      <div className="flex h-full flex-col items-center justify-center">
        <span
          data-intro-logo
          className="block h-[34px] w-[152px] bg-current md:h-[44px] md:w-[196px]"
          style={{ mask: LOGO_MASK, WebkitMask: LOGO_MASK }}
        />
      </div>
      <div
        data-intro-meta
        className="gutter label-sm absolute inset-x-0 bottom-0 flex items-end justify-between pb-6"
      >
        <span className="opacity-60">Elevated activewear</span>
        <span className="display text-[clamp(56px,8vw,120px)] leading-none tabular-nums">
          <span data-intro-count>0</span>
          <span className="text-[0.4em] not-italic opacity-60">%</span>
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gold/15">
        <div data-intro-line className="h-full origin-left bg-gold" />
      </div>
    </div>
  );
}
