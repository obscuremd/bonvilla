"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import Footer from "@/components/localComponents/footer";
import Header from "@/components/localComponents/header";
import Intro from "@/components/motion/Intro";
import ShopTab from "@/components/motion/ShopTab";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

// Pages that lay out their own full-width sections (dark, espresso theme)
const BARE = /^\/($|shop$|category\/|product\/|about$)/;
// Pages where the floating "Shop" tab would only get in the way
const NO_TAB = /^\/(shop|cart|checkout)/;

export default function LayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isCms = pathname.startsWith("/cms");
  const mainRef = useRef<HTMLElement>(null);

  // Soft fade between pages
  useGSAP(
    () => {
      if (isCms || prefersReducedMotion() || !mainRef.current) return;
      gsap.fromTo(
        mainRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.9, ease: "power2.out", clearProps: "opacity" },
      );
    },
    { dependencies: [pathname] },
  );

  // The CMS keeps its original plain wrapper (no smooth scroll, header or footer)
  if (isCms)
    return (
      <div className="flex flex-col min-h-screen">
        <main className="flex-1 px-5 md:px-12 lg:px-20 py-8 space-y-24 md:space-y-32">
          {children}
        </main>
      </div>
    );

  return (
    <SmoothScroll>
      <div className="store relative">
        <Intro />
        <Header />
        <main ref={mainRef} className="relative min-h-screen">
          {BARE.test(pathname) ? (
            children
          ) : (
            // Older utility pages (cart, contact...) were designed on a light ground
            <div
              data-theme="light"
              className="gutter bg-cream pt-[calc(var(--header-h)+3rem)] pb-24 text-slate"
            >
              {children}
            </div>
          )}
        </main>
        <Footer />
        {!NO_TAB.test(pathname) && <ShopTab />}
        <div className="grain" aria-hidden />
      </div>
    </SmoothScroll>
  );
}
