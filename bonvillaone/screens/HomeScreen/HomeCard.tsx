"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import ProductCard from "@/components/localComponents/productCard";
import Arrow from "@/components/motion/Arrow";
import ParallaxImage from "@/components/motion/ParallaxImage";
import Roll from "@/components/motion/Roll";
import ScrubText from "@/components/motion/ScrubText";
import SplitHeading from "@/components/motion/SplitHeading";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { IMAGERY } from "@/lib/imagery";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  heroImages?: string[];
}

/* ══════════════════════════════
   STORY — peach interlude with a swash initial
══════════════════════════════ */
export function Story({
  statement = "Every stitch, fibre and silhouette is decided with one question in mind: does it make her feel unstoppable?",
  body = "Bonvilla began with a simple frustration. Gymwear was either beautiful or built to work, rarely both. So we started again from the fabric up, testing every seam through real training until it felt like a second skin and looked like something you'd want to be seen in.",
  image = IMAGERY.studio,
}: {
  statement?: string;
  body?: string;
  image?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-swash]",
        { yPercent: 12, rotate: -4 },
        {
          yPercent: -12,
          rotate: 3,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
      gsap.from("[data-story-in]", {
        y: 40,
        autoAlpha: 0,
        duration: 1.5,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-story-grid]", start: "top 80%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-theme="light" className="relative overflow-hidden py-24 md:py-40">
      <span
        data-swash
        aria-hidden
        className="script pointer-events-none absolute -left-[4vw] top-[2%] select-none text-[clamp(260px,42vw,680px)] leading-none opacity-[0.07]"
      >
        B
      </span>

      <div className="gutter label-sm flex justify-between opacity-60">
        <span>Our story</span>
        <span>( 01 )</span>
      </div>

      <ScrubText
        as="h2"
        className="display gutter relative mx-auto mt-14 max-w-[19ch] text-center text-[clamp(38px,5.4vw,88px)] leading-[0.98] md:mt-20"
      >
        {statement}
      </ScrubText>

      <div
        data-story-grid
        className="gutter relative mt-20 grid items-end gap-10 md:mt-32 md:grid-cols-12"
      >
        <div data-story-in className="md:col-span-4 md:col-start-2">
          <div className="card-frame p-[5px]">
            <ParallaxImage
              src={image}
              alt="Training in Bonvilla"
              sizes="(min-width: 768px) 33vw, 100vw"
              speed={16}
              className="aspect-[4/5] rounded-[7px]"
            />
          </div>
        </div>
        <div className="space-y-8 md:col-span-5 md:col-start-7 md:pb-6">
          <p data-story-in className="para indent-first text-[15px] md:text-[16px]">
            {body}
          </p>
          <div data-story-in className="flex items-end justify-between gap-6">
            <span className="script text-[56px] leading-none md:text-[72px]">Bonvilla</span>
            <Link href="/about" className="arr-host label-sm flex items-center gap-2">
              <Roll>Read our story</Roll>
              <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════
   COLLECTION — pinned horizontal gallery
══════════════════════════════ */
export function CollectionScroll({ products }: { products: ProductData[] }) {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = ref.current;
      const track = trackRef.current;
      if (!section || !track || prefersReducedMotion()) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        if (distance() < 40) return;
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.fromTo(
          "[data-col-progress]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: 1,
            },
          },
        );
      });
      gsap.from("[data-col-in]", {
        y: 50,
        autoAlpha: 0,
        duration: 1.5,
        stagger: 0.07,
        ease: "expo.out",
        scrollTrigger: { trigger: section, start: "top 75%", once: true },
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [products.length] },
  );

  if (!products.length) return null;

  return (
    <section ref={ref} data-theme="dark" className="relative overflow-hidden">
      <div className="scrollbar-none overflow-x-auto md:overflow-visible">
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-3 px-[var(--gutter)] py-24 md:h-[100svh] md:items-center md:gap-4 md:py-0"
        >
          <div
            data-col-in
            className="flex w-[78vw] shrink-0 flex-col justify-between gap-10 pr-6 sm:w-[52vw] md:h-[min(72vh,640px)] md:w-[34vw] md:pr-12"
          >
            <p className="label-sm opacity-60">
              The collection <span className="ml-1 tabular-nums">( {products.length} )</span>
            </p>
            <div className="space-y-6">
              <h2 className="display text-[clamp(52px,6.6vw,112px)]">
                Pieces made for motion
              </h2>
              <p className="para max-w-[34ch] text-[15px] opacity-75">
                Sculpting leggings, supportive bras and easy layers, cut to move with you from
                the first rep to the last stretch.
              </p>
              <Link href="/shop" className="btn-pill">
                <Roll>Shop all</Roll>
                <Arrow />
              </Link>
            </div>
          </div>

          {products.map((p) => (
            <div key={p._id} data-col-in className="shrink-0 md:flex md:h-[min(72vh,640px)] md:items-center">
              <ProductCard
                product={p}
                variant="grid"
                className="w-[70vw] sm:w-[44vw] md:w-[min(26vw,46vh)]"
              />
            </div>
          ))}

          <div className="flex w-[50vw] shrink-0 items-center justify-center sm:w-[34vw] md:w-[26vw]">
            <Link
              href="/shop"
              className="btn-circle h-40 w-40 flex-col gap-2 md:h-48 md:w-48"
            >
              <span className="display text-[28px] md:text-[34px]">View all</span>
              <Arrow />
            </Link>
          </div>
        </div>
      </div>
      <div className="gutter absolute inset-x-0 bottom-8 hidden md:block">
        <div className="h-px bg-gold/15">
          <div data-col-progress className="h-full origin-left scale-x-0 bg-gold" />
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════
   ATELIER — image that opens to full bleed, then categories
══════════════════════════════ */
const FALLBACK_TILES = [
  { name: "New arrivals", href: "/shop?sort=new", image: IMAGERY.lift, note: "Just landed" },
  { name: "Bestsellers", href: "/shop?sort=bestsellers", image: IMAGERY.core, note: "Most loved" },
  { name: "The collection", href: "/shop", image: IMAGERY.street, note: "Everything" },
];

export function Atelier({ categories = [] }: { categories: Category[] }) {
  const ref = useRef<HTMLElement>(null);

  const tiles = categories.length
    ? categories.map((c, i) => ({
        name: c.name,
        href: `/category/${c.slug}`,
        image: c.imageUrl || c.heroImages?.[0] || FALLBACK_TILES[i % 3].image,
        note: c.description || "Explore",
      }))
    : FALLBACK_TILES;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" },
        (ctx) => {
          const desktop = ctx.conditions?.desktop;
          const from = desktop
            ? "inset(17% 31% 17% 31% round 14px)"
            : "inset(24% 10% 24% 10% round 12px)";
          gsap.set("[data-expand]", { clipPath: from });
          gsap.set("[data-expand-copy]", { autoAlpha: 0, y: 40 });
          gsap
            .timeline({
              scrollTrigger: {
                trigger: "[data-expand-wrap]",
                start: "top top",
                end: "+=130%",
                pin: true,
                scrub: 1,
                anticipatePin: 1,
              },
            })
            .to("[data-expand]", { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 1 }, 0)
            .fromTo("[data-expand] img", { scale: 1.3 }, { scale: 1, ease: "power2.inOut", duration: 1 }, 0)
            .to("[data-expand-shade]", { opacity: 1, duration: 0.5 }, 0.5)
            .to("[data-expand-copy]", { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.62)
            .to({}, { duration: 0.25 });
        },
      );
      gsap.from("[data-tile]", {
        x: 120,
        autoAlpha: 0,
        duration: 1.6,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-tiles]", start: "top 85%", once: true },
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-theme="dark" className="relative">
      <div data-expand-wrap className="relative h-[100svh] overflow-hidden">
        <div data-expand className="absolute inset-0 overflow-hidden">
          <img src={IMAGERY.group} alt="" loading="lazy" className="h-full w-full object-cover" />
          <div data-expand-shade className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(27,16,9,0.75),rgba(27,16,9,0.35))] opacity-0 motion-reduce:opacity-100" />
        </div>
        <div
          data-expand-copy
          className="gutter absolute inset-0 flex flex-col items-center justify-center text-center"
        >
          <p className="label-sm opacity-75">The atelier</p>
          <h2 className="display mt-5 max-w-[13ch] text-[clamp(54px,8.6vw,148px)]">
            Made for the hours you train
          </h2>
          <Link href="/shop" className="btn-pill btn-pill--lg mt-10">
            <Roll>Explore the range</Roll>
            <Arrow />
          </Link>
        </div>
      </div>

      <div className="py-24 md:py-36">
        <div className="gutter mb-10 flex items-end justify-between gap-6 md:mb-14">
          <div className="space-y-3">
            <p className="label-sm opacity-60">Shop by category</p>
            <SplitHeading className="display text-[clamp(44px,6vw,96px)]">Find your fit</SplitHeading>
          </div>
          <p className="label-sm hidden opacity-50 md:block">Drag or scroll →</p>
        </div>
        <div
          data-tiles
          className="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] [scroll-padding-inline:var(--gutter)] md:gap-4"
        >
          {tiles.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              data-tile
              className="group card-frame arr-host block w-[74vw] shrink-0 snap-start p-[5px] sm:w-[46vw] md:w-[31vw]"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[7px]">
                <img
                  src={t.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-soft)] group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between px-3 pb-3 pt-4">
                <div>
                  <p className="display text-[30px] leading-none">{t.name}</p>
                  <p className="label-sm mt-1.5 line-clamp-1 opacity-55">{t.note}</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-ink/20 transition-colors duration-500 group-hover:bg-ink group-hover:text-gold">
                  <Arrow />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════
   TESTIMONIALS — one voice at a time, on peach
══════════════════════════════ */
const reviews = [
  { name: "Amara O.", text: "The Sculpt Set is genuinely the most comfortable gymwear I've ever owned.", item: "Sculpt Seamless Set" },
  { name: "Jade K.", text: "Squat-proof, doesn't roll down, doesn't go see-through. Found my forever legging.", item: "Elevate Legging" },
  { name: "Priya M.", text: "I've bought four colours now. The quality is ridiculous for the price point.", item: "Define Sports Bra" },
  { name: "Chloe R.", text: "Fast delivery, beautiful packaging. The hoodie fits perfectly cropped.", item: "Flow Cropped Hoodie" },
  { name: "Sade B.", text: "Finally a brand that gets it. Every piece feels premium.", item: "Power Ribbed Tank" },
];
const DWELL = 7;

export function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + reviews.length) % reviews.length);

  useGSAP(
    () => {
      const quote = ref.current?.querySelector("[data-quote]");
      const bar = ref.current?.querySelector("[data-progress]");
      if (!quote || !bar) return;
      if (!prefersReducedMotion()) {
        const split = SplitText.create(quote, { type: "lines", mask: "lines", linesClass: "split-line" });
        gsap.from(split.lines, { yPercent: 115, duration: 1.4, stagger: 0.08, ease: "expo.out" });
        gsap.from("[data-quote-meta]", { autoAlpha: 0, y: 12, duration: 1.2, delay: 0.3 });
      }
      // Progress line doubles as the auto-advance timer
      gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: DWELL, ease: "none", onComplete: () => go(1) });
    },
    { scope: ref, dependencies: [index], revertOnUpdate: true },
  );

  const r = reviews[index];
  return (
    <section ref={ref} data-theme="light" className="gutter relative overflow-hidden py-28 md:py-40">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <p className="label-sm opacity-60">In their words</p>
        <span aria-hidden className="script mt-6 h-[0.5em] text-[120px] leading-[0.9] opacity-80">
          &ldquo;
        </span>
        <blockquote
          key={index}
          data-quote
          className="display mt-2 min-h-[3.2em] text-[clamp(32px,4.4vw,68px)] leading-[1.02]"
        >
          {r.text}
        </blockquote>
        <p key={`m${index}`} data-quote-meta className="label-sm mt-10 opacity-60">
          {r.name} <span className="mx-2 opacity-40">·</span> {r.item}
        </p>
        <div className="mt-12 flex w-full max-w-md items-center gap-5">
          <button
            type="button"
            aria-label="Previous review"
            onClick={() => go(-1)}
            className="btn-circle h-11 w-11 rotate-180"
          >
            <Arrow dir="right" />
          </button>
          <span className="label-sm tabular-nums opacity-60">
            {String(index + 1).padStart(2, "0")} / {String(reviews.length).padStart(2, "0")}
          </span>
          <div className="relative h-px flex-1 bg-ink/15">
            <div data-progress className="absolute inset-0 origin-left bg-ink" />
          </div>
          <button
            type="button"
            aria-label="Next review"
            onClick={() => go(1)}
            className="btn-circle h-11 w-11"
          >
            <Arrow dir="right" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════
   CLOSING — last word before the footer
══════════════════════════════ */
export function Closing() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const trigger = { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo("[data-float-a]", { yPercent: 30, rotate: -7 }, { yPercent: -30, rotate: -2, ease: "none", scrollTrigger: trigger });
      gsap.fromTo("[data-float-b]", { yPercent: -10, rotate: 6 }, { yPercent: -60, rotate: 2, ease: "none", scrollTrigger: trigger });
      gsap.from("[data-close-in]", {
        y: 40,
        autoAlpha: 0,
        duration: 1.5,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: ref.current, start: "top 70%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-theme="dark" className="relative overflow-hidden py-32 md:py-52">
      <div
        data-float-a
        className="card-frame absolute left-[var(--gutter)] top-[14%] hidden w-[17vw] p-[5px] md:block"
      >
        <img src={IMAGERY.street} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-[7px] object-cover" />
      </div>
      <div
        data-float-b
        className="card-frame absolute bottom-[6%] right-[calc(var(--gutter)+4vw)] hidden w-[14vw] p-[5px] md:block"
      >
        <img src={IMAGERY.fabric} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-[7px] object-cover" />
      </div>

      <div className="gutter relative flex flex-col items-center text-center">
        <p data-close-in className="label-sm opacity-60">Ready when you are</p>
        <h2 data-close-in className="display mt-6 text-[clamp(60px,10vw,172px)] leading-[0.88]">
          Every rep,
          <br />
          every <span className="script text-[0.82em] not-italic">morning</span>
        </h2>
        <p data-close-in className="para mt-8 max-w-[36ch] text-[15px] opacity-75">
          Pieces that hold their shape and yours, from the first alarm to the last stretch.
        </p>
        <div data-close-in className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-pill btn-pill--lg">
            <Roll>Shop the collection</Roll>
            <Arrow />
          </Link>
          <Link href="/about" className="btn-pill btn-pill--lg btn-pill--ghost">
            <Roll>Our story</Roll>
          </Link>
        </div>
      </div>
    </section>
  );
}
