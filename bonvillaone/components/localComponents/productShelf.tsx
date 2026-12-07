"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import Arrow from "@/components/motion/Arrow";
import Roll from "@/components/motion/Roll";
import SplitHeading from "@/components/motion/SplitHeading";
import ProductCard from "./productCard";

interface ProductShelfProps {
  title: string;
  label: string;
  products: ProductData[];
  href?: string;
  /** Show category chips that filter the shelf */
  filters?: boolean;
  className?: string;
}

/**
 * Horizontal product rail: drag or swipe to browse, with a progress line
 * and round arrow controls. Cards glide in the first time the rail is seen.
 */
function ProductShelf({
  title,
  label,
  products,
  href = "/shop",
  filters = false,
  className,
}: ProductShelfProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("all");

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of products) {
      const c = typeof p.category === "object" ? p.category : null;
      if (c?.slug && c.name) seen.set(c.slug, c.name);
    }
    return [...seen.entries()];
  }, [products]);

  const list =
    active === "all"
      ? products
      : products.filter(
          (p) => typeof p.category === "object" && p.category?.slug === active,
        );

  /* ── progress line + drag to scroll ── */
  useGSAP(
    () => {
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) return;

      const update = () => {
        const max = track.scrollWidth - track.clientWidth;
        const ratio = track.scrollWidth ? track.clientWidth / track.scrollWidth : 1;
        const progress = max > 0 ? track.scrollLeft / max : 0;
        gsap.to(thumb, {
          width: `${Math.max(ratio, 0.08) * 100}%`,
          left: `${progress * (1 - Math.max(ratio, 0.08)) * 100}%`,
          duration: 0.6,
          ease: "power3.out",
          overwrite: true,
        });
      };
      update();
      track.addEventListener("scroll", update, { passive: true });
      const ro = new ResizeObserver(update);
      ro.observe(track);

      // Mouse drag (touch already swipes natively)
      let down = false;
      let moved = false;
      let startX = 0;
      let startLeft = 0;
      const onDown = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        down = true;
        moved = false;
        startX = e.clientX;
        startLeft = track.scrollLeft;
        gsap.killTweensOf(track);
      };
      const onMove = (e: PointerEvent) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 5) {
          moved = true;
          track.classList.add("cursor-grabbing");
        }
        track.scrollLeft = startLeft - dx;
      };
      const onUp = () => {
        down = false;
        track.classList.remove("cursor-grabbing");
      };
      // A drag shouldn't open the product under the pointer
      const onClick = (e: MouseEvent) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      };
      track.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      track.addEventListener("click", onClick, true);

      return () => {
        track.removeEventListener("scroll", update);
        ro.disconnect();
        track.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        track.removeEventListener("click", onClick, true);
      };
    },
    { scope: sectionRef, dependencies: [list.length] },
  );

  /* ── cards glide in on first view ── */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-card]", {
        x: 140,
        autoAlpha: 0,
        duration: 1.7,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: trackRef.current, start: "top 85%", once: true },
      });
    },
    { scope: sectionRef },
  );

  function choose(slug: string) {
    if (slug === active) return;
    setActive(slug);
    requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track) return;
      track.scrollLeft = 0;
      if (!prefersReducedMotion())
        gsap.fromTo(
          track.querySelectorAll("[data-card]"),
          { y: 30, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1, stagger: 0.05, ease: "expo.out" },
        );
    });
  }

  function step(dir: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    gsap.to(track, {
      scrollLeft: gsap.utils.clamp(0, max, track.scrollLeft + dir * track.clientWidth * 0.75),
      duration: 1.2,
      ease: "expo.out",
      overwrite: true,
    });
  }

  if (!products.length) return null;

  return (
    <section ref={sectionRef} data-theme="dark" className={cn("w-full space-y-10", className)}>
      <div className="gutter flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <p className="label-sm opacity-60">{label}</p>
          <SplitHeading className="display text-[clamp(44px,6vw,96px)]">{title}</SplitHeading>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          {filters && categories.length > 1 ? (
            <div className="flex flex-wrap gap-2">
              {[["all", "All"] as const, ...categories].map(([slug, name]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => choose(slug)}
                  className={cn(
                    "btn-pill h-9 px-4 text-[12.5px]",
                    active === slug ? "" : "btn-pill--ghost opacity-70",
                  )}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : null}
          <Link href={href} className="arr-host label-sm flex items-center gap-2">
            <Roll>View all</Roll>
            <Arrow />
          </Link>
        </div>
      </div>

      <div
        ref={trackRef}
        className="scrollbar-none flex cursor-grab snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] [scroll-padding-inline:var(--gutter)] md:snap-none md:gap-4"
      >
        {list.length ? (
          list.map((p) => (
            <div key={p._id} className="snap-start">
              <ProductCard product={p} variant="rail" />
            </div>
          ))
        ) : (
          <p className="display py-16 text-3xl opacity-40">Nothing here yet.</p>
        )}
      </div>

      <div className="gutter flex items-center gap-6">
        <div className="relative h-px flex-1 bg-current/15">
          <div ref={thumbRef} className="absolute inset-y-0 left-0 w-1/4 bg-current" />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous"
            onClick={() => step(-1)}
            className="btn-circle h-11 w-11 rotate-180"
          >
            <Arrow dir="right" />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => step(1)}
            className="btn-circle h-11 w-11"
          >
            <Arrow dir="right" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProductShelf;
