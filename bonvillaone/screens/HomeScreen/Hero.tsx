"use client";

import Link from "next/link";
import { useRef } from "react";
import Arrow from "@/components/motion/Arrow";
import Roll from "@/components/motion/Roll";
import { whenIntroDone } from "@/components/motion/Intro";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { IMAGERY } from "@/lib/imagery";

type Chapter = { title?: string; body?: string };

interface HeroProps {
  headline?: string;
  subline?: string;
  ctaLabel?: string;
  /** CMS pillars, told as the hours of one early morning */
  chapters?: Chapter[];
}

const DEFAULT_CHAPTERS = [
  {
    title: "Performance fabric",
    body: "A four-way stretch knit engineered to move with your body, never against it.",
  },
  {
    title: "Shape that stays",
    body: "Washed two hundred times and still holding its compression and colour.",
  },
  {
    title: "Made with care",
    body: "Recycled fibres, ethical workshops and fewer, better pieces.",
  },
  {
    title: "Loved by thousands",
    body: "Nearly every customer tells us she'd buy again, and bring a friend.",
  },
];

const SCENES = [IMAGERY.hero, IMAGERY.lift, IMAGERY.core, IMAGERY.street, IMAGERY.studio];
const START_MIN = 5 * 60 + 30; // 05:30
const END_MIN = 7 * 60; // 07:00

const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;

/**
 * Pinned opening story: the page holds still while scrolling walks through one
 * early morning. A clock runs from 05:30 to 07:00, scenes dissolve into each
 * other and each CMS pillar takes its turn as a chapter.
 */
export default function Hero({
  headline = "Move with intention.",
  subline = "Premium gymwear designed to sculpt, support and elevate your everyday strength.",
  ctaLabel = "Shop the collection",
  chapters = [],
}: HeroProps) {
  const ref = useRef<HTMLElement>(null);

  const story = DEFAULT_CHAPTERS.map((d, i) => ({
    title: chapters[i]?.title || d.title,
    body: chapters[i]?.body || d.body,
  }));

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root) return;
      const pending = root.querySelectorAll("[data-hero-pending]");
      const release = () => pending.forEach((el) => el.removeAttribute("data-hero-pending"));

      if (prefersReducedMotion()) {
        release();
        return;
      }

      /* The morning: scrubbed while pinned. Built right away (not after the
         fonts) so this pin exists before the pins further down the page. */
      const scenes = gsap.utils.toArray<HTMLElement>("[data-scene]");
      const blocks = gsap.utils.toArray<HTMLElement>("[data-chapter]");
      const marks = gsap.utils.toArray<HTMLElement>("[data-mark]");
      const clockEl = root.querySelector<HTMLElement>("[data-clock]");
      const time = { m: START_MIN };

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * (blocks.length * 0.85 + 0.4)}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        time,
        {
          m: END_MIN,
          ease: "none",
          duration: blocks.length,
          onUpdate: () => {
            if (clockEl) clockEl.textContent = clock(time.m);
          },
        },
        0,
      ).to("[data-progress]", { scaleX: 1, ease: "none", duration: blocks.length }, 0);

      blocks.forEach((block, i) => {
        const outgoing = i === 0 ? "[data-stage0]" : blocks[i - 1];
        tl.to(outgoing, { autoAlpha: 0, y: -50, duration: 0.45 }, i)
          .fromTo(
            scenes[i + 1],
            { autoAlpha: 0, scale: 1.18 },
            { autoAlpha: 1, scale: 1, duration: 0.9 },
            i,
          )
          .fromTo(block, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.55 }, i + 0.3)
          .to(marks[i], { opacity: 1, duration: 0.3 }, i + 0.3);
        if (i > 0) tl.to(marks[i - 1], { opacity: 0.35, duration: 0.3 }, i + 0.3);
      });
      // Linger on the last chapter before releasing the pin
      tl.to({}, { duration: 0.4 });

      /* Opening: plays once, after the loader. Lines are split only once the
         display font is in, so the line breaks are final. */
      let alive = true;
      let stopWaiting = () => {};
      const buildIntro = contextSafe!(() => {
        if (!alive) return;
        const split = SplitText.create(root.querySelector("[data-hero-title]"), {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
        });
        const intro = gsap
          .timeline({ paused: true })
          .from("[data-hero-media]", { scale: 1.3, duration: 3, ease: "expo.out" }, 0)
          .from("[data-hero-media]", { autoAlpha: 0, duration: 1.6, ease: "power2.out" }, 0)
          .from(split.lines, { yPercent: 120, duration: 1.8, stagger: 0.12, ease: "expo.out" }, 0.25)
          .from(
            "[data-hero-fade]",
            { y: 24, autoAlpha: 0, duration: 1.5, stagger: 0.08, ease: "expo.out" },
            0.8,
          );
        // From-states are set in this same frame, so un-hiding causes no flash
        release();
        stopWaiting = whenIntroDone(() => intro.play());
        // Fonts can change heights further down: measure every trigger again
        ScrollTrigger.refresh();
      });
      document.fonts.ready.then(buildIntro);

      return () => {
        alive = false;
        stopWaiting();
      };
    },
    { scope: ref },
  );

  return (
    <>
      <section
        ref={ref}
        data-theme="dark"
        className="relative h-[100svh] min-h-[600px] w-full overflow-hidden"
      >
        {/* Scenes */}
        <div data-hero-media data-hero-pending className="absolute inset-0">
          {SCENES.map((src, i) => (
            <div
              key={src}
              data-scene
              className={`absolute inset-0 will-change-transform ${i > 0 ? "opacity-0" : ""}`}
            >
              <img
                src={src}
                alt=""
                fetchPriority={i === 0 ? "high" : "low"}
                loading={i === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover object-[50%_30%]"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-ink/60" />

        {/* Clock */}
        <div
          data-hero-fade
          data-hero-pending
          className="gutter absolute inset-x-0 top-[calc(var(--header-h)+1.5rem)] flex items-start justify-between"
        >
          <p className="label-sm max-w-[16ch] opacity-75">One morning, before the world wakes up</p>
          <div className="text-right">
            <p data-clock className="display text-[clamp(40px,5vw,72px)] leading-none tabular-nums">
              {clock(START_MIN)}
            </p>
            <p className="label-sm mt-1 opacity-60">Scroll to pass the time</p>
          </div>
        </div>

        {/* Stage 0: the headline */}
        <div
          data-stage0
          className="gutter absolute inset-0 flex flex-col items-center justify-center text-center"
        >
          <h1
            data-hero-title
            data-hero-pending
            className="display max-w-[11ch] text-[clamp(64px,11vw,190px)] leading-[0.86]"
          >
            {headline}
          </h1>
          <p
            data-hero-fade
            data-hero-pending
            className="para mt-8 max-w-[38ch] text-[15px] opacity-80 md:mt-10"
          >
            {subline}
          </p>
          <div data-hero-fade data-hero-pending className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-pill btn-pill--lg">
              <Roll>{ctaLabel}</Roll>
              <Arrow />
            </Link>
            <Link href="/about" className="btn-pill btn-pill--lg btn-pill--ghost">
              <Roll>Our story</Roll>
            </Link>
          </div>
        </div>

        {/* Chapters */}
        {story.map((c, i) => (
          <div
            key={i}
            data-chapter
            className="gutter invisible absolute inset-x-0 bottom-[22%] opacity-0 md:bottom-[18%] motion-reduce:hidden"
          >
            <p className="label-sm mb-4 opacity-60">Chapter {String(i + 1).padStart(2, "0")}</p>
            <h2 className="display max-w-[12ch] text-[clamp(52px,8vw,136px)]">{c.title}</h2>
            <p className="para mt-6 max-w-[40ch] text-[15px] opacity-80 indent-first">{c.body}</p>
          </div>
        ))}

        {/* Chapter index + progress */}
        <div
          data-hero-fade
          data-hero-pending
          className="gutter absolute inset-x-0 bottom-0 pb-6"
        >
          <ol className="label-sm mb-4 hidden grid-cols-4 gap-6 md:grid">
            {story.map((c, i) => (
              <li key={i} data-mark className="flex gap-3 opacity-35">
                <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="truncate">{c.title}</span>
              </li>
            ))}
          </ol>
          <div className="h-px w-full bg-gold/20">
            <div data-progress className="h-full origin-left scale-x-0 bg-gold" />
          </div>
        </div>
      </section>

      {/* Reduced motion: the chapters as a plain list instead of a pinned story */}
      <section data-theme="dark" className="gutter hidden gap-10 py-20 md:grid-cols-4 motion-reduce:grid">
        {story.map((c, i) => (
          <div key={i} className="space-y-3">
            <p className="label-sm opacity-60">{String(i + 1).padStart(2, "0")}</p>
            <h2 className="display text-4xl">{c.title}</h2>
            <p className="para opacity-75">{c.body}</p>
          </div>
        ))}
      </section>
    </>
  );
}
