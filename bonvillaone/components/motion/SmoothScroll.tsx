"use client";

import "lenis/dist/lenis.css";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

/** The page's Lenis instance, or null where smooth scroll is off (CMS, reduced motion). */
export function useLenis() {
  return useContext(LenisContext);
}

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const enabled = !pathname.startsWith("/cms");
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const instance = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      // Dialogs, drawers and overflow lists keep their own native scroll
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      anchors: { offset: -96 },
    });

    // Drive Lenis from GSAP's ticker so ScrollTrigger and Lenis share one frame
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Radix dialogs/menus lock the page by styling <body>; pause Lenis while they do
    const syncLock = () => {
      const body = document.body;
      const locked =
        body.hasAttribute("data-scroll-locked") ||
        getComputedStyle(body).overflow === "hidden";
      if (locked) instance.stop();
      else instance.start();
    };
    const observer = new MutationObserver(syncLock);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["style", "class", "data-scroll-locked"],
    });
    syncLock();

    // Lenis can only exist after mount; publish it so consumers (useLenis) re-render with it
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, [enabled]);

  // New page: recalculate trigger positions once it has laid out
  useEffect(() => {
    lenis?.resize();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname, lenis]);

  return (
    <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
  );
}
