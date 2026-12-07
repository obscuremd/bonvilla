"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import Arrow from "@/components/motion/Arrow";
import Roll from "@/components/motion/Roll";
import ProductCard from "./productCard";

export type SortKey = "new" | "bestsellers" | "price-asc" | "price-desc";

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "new", label: "Newest" },
  { key: "bestsellers", label: "Bestsellers" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
];

/* ══════════════════════════════
   HERO — oversized italic title sinking into the image
══════════════════════════════ */
export function CatalogueHero({
  title,
  eyebrow,
  intro,
  images,
}: {
  title: string;
  eyebrow?: string;
  intro?: string;
  images: string[];
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;
      const slides = gsap.utils.toArray<HTMLElement>("[data-slide]");

      gsap.from("[data-cat-media]", { scale: 1.25, duration: 2.6, ease: "expo.out" });
      gsap.to("[data-cat-media]", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.from("[data-cat-fade]", { y: 20, autoAlpha: 0, duration: 1.4, stagger: 0.1, delay: 0.5 });

      // More than one hero image: slow crossfade loop
      if (slides.length > 1) {
        const loop = gsap.timeline({ repeat: -1 });
        slides.forEach((slide, i) => {
          const next = slides[(i + 1) % slides.length];
          loop
            .to(next, { autoAlpha: 1, duration: 1.6, ease: "power2.inOut" }, "+=4.5")
            .fromTo(next, { scale: 1.08 }, { scale: 1, duration: 6, ease: "none" }, "<")
            .set(slide, { autoAlpha: 0 })
            .set(next, { zIndex: i + 2 });
        });
      }

      const split = contextSafe!(() => {
        const s = SplitText.create(root.querySelector("[data-cat-title]"), {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
        });
        gsap.from(s.lines, { yPercent: 115, duration: 1.7, stagger: 0.1, ease: "expo.out" });
      });
      document.fonts.ready.then(split);
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      data-theme="dark"
      className="relative flex h-[78svh] min-h-[520px] items-end overflow-hidden"
    >
      <div data-cat-media className="absolute inset-0">
        {images.map((src, i) => (
          <div
            key={src + i}
            data-slide
            className={cn("absolute inset-0", i > 0 && "invisible opacity-0")}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-ink/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/50" />

      <div className="gutter relative w-full pb-10 text-center md:pb-14">
        {eyebrow ? (
          <p data-cat-fade className="label-sm mb-5 opacity-70">
            {eyebrow}
          </p>
        ) : null}
        <h1
          data-cat-title
          className="display mx-auto max-w-[14ch] text-[clamp(72px,13vw,220px)] leading-[0.84]"
        >
          {title}
        </h1>
        {intro ? (
          <p data-cat-fade className="para mx-auto mt-7 max-w-[46ch] text-[15px] opacity-75">
            {intro}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/* ══════════════════════════════
   TOOLBAR — count, category chips, sort
══════════════════════════════ */
export function CatalogueToolbar({
  count,
  categories,
  activeSlug,
  sort,
  basePath,
}: {
  count: number;
  categories: { name: string; slug: string }[];
  activeSlug?: string;
  sort: SortKey;
  basePath: string;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = SORT_OPTIONS.find((o) => o.key === sort) ?? SORT_OPTIONS[0];
  const chips = [{ name: "All", slug: "" }, ...categories];

  return (
    <div
      data-theme="dark"
      className="gutter label-sm sticky top-[var(--header-h)] z-30 grid grid-cols-[1fr_auto] items-center gap-4 border-y border-gold/10 py-3 md:grid-cols-[1fr_auto_1fr]"
    >
      <span className="tabular-nums opacity-60">
        {count} {count === 1 ? "piece" : "pieces"}
      </span>

      <nav
        aria-label="Categories"
        className="scrollbar-none col-span-2 row-start-2 flex gap-1.5 overflow-x-auto md:col-span-1 md:row-start-1"
      >
        {chips.map((c) => {
          const isActive = (activeSlug ?? "") === c.slug;
          return (
            <Link
              key={c.slug || "all"}
              href={c.slug ? `/category/${c.slug}` : "/shop"}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "btn-pill h-8 shrink-0 px-3.5 text-[12.5px]",
                !isActive && "btn-pill--ghost opacity-70 hover:opacity-100",
              )}
            >
              <Roll>{c.name}</Roll>
            </Link>
          );
        })}
      </nav>

      <div ref={boxRef} className="relative justify-self-end">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="listbox"
          className="flex items-center gap-2"
        >
          <span className="opacity-60">Sort by</span>
          <Roll>{current.label}</Roll>
          <span
            className={cn(
              "text-[9px] transition-transform duration-500 ease-[var(--ease-ui)]",
              open && "rotate-180",
            )}
          >
            ▾
          </span>
        </button>
        <div
          className={cn(
            "card-frame absolute right-0 top-full z-10 mt-3 min-w-[210px] p-2 transition-all duration-500 ease-[var(--ease-ui)]",
            open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
          )}
        >
          <ul role="listbox" aria-label="Sort products" className="relative z-10">
            {SORT_OPTIONS.map((o) => (
              <li key={o.key}>
                <Link
                  href={`${basePath}?sort=${o.key}`}
                  scroll={false}
                  role="option"
                  aria-selected={o.key === sort}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-md px-3 py-2 hover:bg-frame",
                    o.key === sort && "bg-frame",
                  )}
                >
                  {o.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════
   GRID — cards rise in, row by row
══════════════════════════════ */
export function CatalogueGrid({ products }: { products: ProductData[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-grid-item]");
      gsap.set(cards, { y: 70, autoAlpha: 0 });
      ScrollTrigger.batch(cards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 1.5,
            stagger: 0.08,
            ease: "expo.out",
            overwrite: true,
          }),
      });
    },
    { scope: ref, dependencies: [products.map((p) => p._id).join()], revertOnUpdate: true },
  );

  if (!products.length)
    return (
      <div data-theme="dark" className="gutter flex flex-col items-center py-32 text-center">
        <p className="display text-[clamp(44px,6vw,88px)]">Nothing here yet</p>
        <p className="para mt-4 max-w-[36ch] opacity-60">
          New pieces are on their way. In the meantime, the rest of the collection is waiting.
        </p>
        <Link href="/shop" className="btn-pill mt-8">
          <Roll>See everything</Roll>
          <Arrow />
        </Link>
      </div>
    );

  return (
    <div
      ref={ref}
      data-theme="dark"
      className="gutter grid grid-cols-1 gap-3 py-10 sm:grid-cols-2 md:gap-4 md:py-14 lg:grid-cols-3 2xl:grid-cols-4"
    >
      {products.map((p) => (
        <div key={p._id} data-grid-item>
          <ProductCard product={p} variant="grid" />
        </div>
      ))}
    </div>
  );
}
