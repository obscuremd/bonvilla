import type { Metadata } from "next";
import Link from "next/link";
import { CatalogueHero } from "@/components/localComponents/Catalogue";
import Arrow from "@/components/motion/Arrow";
import Counter from "@/components/motion/Counter";
import ParallaxImage from "@/components/motion/ParallaxImage";
import Reveal from "@/components/motion/Reveal";
import Roll from "@/components/motion/Roll";
import ScrubText from "@/components/motion/ScrubText";
import { Closing } from "@/screens/HomeScreen/HomeCard";
import { IMAGERY } from "@/lib/imagery";
import { blockValue, getSitePage } from "@/lib/queries";

// Render on every request so CMS edits show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our story — Bonvilla",
  description: "Why Bonvilla exists, and how every piece is made.",
};

const STATS = [
  { val: "12k+", label: "Women in our community" },
  { val: "98%", label: "Would recommend us" },
  { val: "2,400+", label: "Styles designed" },
  { val: "2021", label: "Founded" },
];

const VALUES = [
  {
    title: "Performance first",
    body: "Every design decision starts with how it performs. Does it hold its shape? Does it move with you? Does it last?",
  },
  {
    title: "Designed for real women",
    body: "We design for every body type, not the sample size. Our fit is tested on a diverse team before anything reaches you.",
  },
  {
    title: "Sustainable craft",
    body: "We use recycled fibres wherever possible and work only with factories that meet our ethical production standards.",
  },
  {
    title: "Community at heart",
    body: "Every review, every tag and every message from our community shapes what we build next.",
  },
];

export default async function AboutPage() {
  const content = await getSitePage("about");
  const block = (key: string, fallback: string) => blockValue(content, key) ?? fallback;

  // CMS (page "about"): about_headline, about_body, about_image, about_mission
  const headline = block("about_headline", "We exist to elevate.");
  const body = block(
    "about_body",
    `Bonvilla was born from a simple frustration: gymwear that looked beautiful but fell apart the moment you actually trained in it.\n\nWe set out to change that. Every piece we make starts with performance: four-way stretch, squat-proof fabrics, seams placed where they don't dig. Then we layer in the aesthetic, because you shouldn't have to choose.\n\nWe design for the woman who shows up. Whether that's 5am in a gym that's too cold, a yoga class at midday, or a walk that turns into a run, she deserves gear that moves with her.`,
  );
  const image = block("about_image", IMAGERY.studio);
  const mission = block("about_mission", "To make women feel unstoppable, in the gym and beyond.");
  const paragraphs = body.split(/\n\s*\n/).filter(Boolean);

  return (
    <>
      <CatalogueHero title={headline} eyebrow="Our story" images={[image]} />

      {/* Mission */}
      <section data-theme="light" className="relative overflow-hidden py-24 md:py-40">
        <div className="gutter label-sm flex justify-between opacity-60">
          <span>Our mission</span>
          <span>( 01 )</span>
        </div>
        <span
          aria-hidden
          className="script mx-auto mt-10 block h-[0.45em] text-center text-[150px] leading-[0.9] opacity-80"
        >
          &ldquo;
        </span>
        <ScrubText
          as="blockquote"
          className="display gutter mx-auto max-w-[18ch] text-center text-[clamp(42px,6vw,100px)] leading-[0.98]"
        >
          {mission}
        </ScrubText>
      </section>

      {/* Who we are */}
      <section data-theme="dark" className="gutter py-24 md:py-40">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
              <p className="label-sm opacity-60">Who we are</p>
              <div className="card-frame mt-8 p-[5px]">
                <ParallaxImage
                  src={IMAGERY.core}
                  alt="Bonvilla in training"
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="aspect-[4/5] rounded-[7px]"
                />
              </div>
            </div>
          </div>
          <Reveal className="space-y-6 md:col-span-6 md:col-start-7 md:pt-24">
            {paragraphs.map((para, i) => (
              <p
                key={i}
                data-reveal
                className={
                  i === 0
                    ? "display text-[clamp(30px,3vw,46px)] leading-[1.08]"
                    : "para indent-first text-[15px] opacity-80 md:text-[16px]"
                }
              >
                {para}
              </p>
            ))}
            <div data-reveal className="flex items-end justify-between gap-6 pt-6">
              <span className="script text-[64px] leading-none md:text-[80px]">Bonvilla</span>
              <Link href="/shop" className="btn-pill">
                <Roll>Shop the collection</Roll>
                <Arrow />
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Numbers */}
        <Reveal className="mt-24 grid grid-cols-2 border-t border-gold/10 md:mt-40 md:grid-cols-4">
          {STATS.map(({ val, label }, i) => (
            <div
              key={label}
              data-reveal
              className={`space-y-3 border-gold/10 py-10 md:px-8 md:first:pl-0 ${i % 2 === 0 ? "border-r pr-6" : "pl-6"} md:border-r md:last:border-r-0`}
            >
              <Counter value={val} className="display block text-[clamp(56px,6vw,96px)] leading-none" />
              <p className="label-sm opacity-60">{label}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Values */}
      <section data-theme="light" className="gutter py-24 md:py-40">
        <div className="mb-14 flex items-end justify-between gap-6 md:mb-20">
          <h2 className="display text-[clamp(52px,7vw,120px)]">What we stand for</h2>
          <span className="label-sm hidden opacity-60 md:block">( 02 )</span>
        </div>
        <Reveal as="ol" className="border-t border-ink/15">
          {VALUES.map(({ title, body: text }, i) => (
            <li
              key={title}
              data-reveal
              className="grid gap-4 border-b border-ink/15 py-8 md:grid-cols-12 md:items-baseline md:py-10"
            >
              <span className="label-sm tabular-nums opacity-50 md:col-span-1">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="display text-[clamp(34px,3.4vw,56px)] leading-none md:col-span-5">
                {title}
              </h3>
              <p className="para max-w-[46ch] text-[15px] opacity-75 md:col-span-5 md:col-start-8">
                {text}
              </p>
            </li>
          ))}
        </Reveal>
      </section>

      <Closing />
    </>
  );
}
