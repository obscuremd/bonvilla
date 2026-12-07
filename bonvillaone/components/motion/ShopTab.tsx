"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { whenIntroDone } from "@/components/motion/Intro";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Half-moon tab parked on the right edge of the viewport, always one click
 * from the shop. Slides away while the footer is on screen.
 */
export default function ShopTab() {
  const ref = useRef<HTMLAnchorElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const reduce = prefersReducedMotion();
      const show = (on: boolean) =>
        gsap.to(el, {
          xPercent: on ? 0 : 110,
          duration: reduce ? 0 : 1.1,
          ease: "expo.out",
          overwrite: true,
        });

      gsap.set(el, { xPercent: 110 });
      const stop = whenIntroDone(() => gsap.delayedCall(reduce ? 0 : 1.2, () => show(true)));

      const footer = document.querySelector("footer");
      const st = footer
        ? ScrollTrigger.create({
            trigger: footer,
            start: "top 85%",
            onEnter: () => show(false),
            onLeaveBack: () => show(true),
          })
        : null;

      return () => {
        stop();
        st?.kill();
      };
    },
    { dependencies: [pathname] },
  );

  return (
    <Link
      ref={ref}
      href="/shop"
      aria-label="Shop the collection"
      className="group fixed right-0 top-1/2 z-40 flex h-[76px] w-[38px] -translate-y-1/2 items-center justify-end overflow-hidden rounded-l-full bg-gold text-ink shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] transition-[width] duration-700 ease-[var(--ease-ui)] hover:w-[50px] md:h-[104px] md:w-[52px] md:hover:w-[66px]"
    >
      <span className="label-sm mr-[9px] origin-center -rotate-90 whitespace-nowrap text-[12px] md:mr-[14px] md:text-[13px]">
        Shop
      </span>
    </Link>
  );
}
