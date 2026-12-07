"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Feather, Lock, RotateCcw, Truck } from "lucide-react";
import Arrow from "@/components/motion/Arrow";
import Roll from "@/components/motion/Roll";
import { useLenis } from "@/components/motion/SmoothScroll";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

type FooterLink = { label: string; href: string };

const DEFAULT_TAGLINE = "Premium gymwear for women who move with purpose.";
const DEFAULT_NEWS_HEADLINE = "Letters from Bonvilla";
const DEFAULT_NEWS_BODY =
  "One short note a month: new drops, training notes and early access. Nothing else.";

// Shown until links are added under CMS > Content > Footer
const defaultFooterLinks: Record<string, FooterLink[]> = {
  Shop: [
    { label: "New arrivals", href: "/shop?sort=new" },
    { label: "Bestsellers", href: "/shop?sort=bestsellers" },
    { label: "All products", href: "/shop" },
  ],
  Company: [
    { label: "Our story", href: "/about" },
    { label: "Sustainability", href: "/sustainability" },
    { label: "Careers", href: "/careers" },
  ],
  Help: [
    { label: "Size guide", href: "/size-guide" },
    { label: "Delivery & returns", href: "/delivery" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact us", href: "/contact" },
  ],
};

const COLUMNS: [placement: string, title: string][] = [
  ["footer_shop", "Shop"],
  ["footer_company", "Company"],
  ["footer_help", "Help"],
];

const FEATURES = [
  {
    Icon: Feather,
    title: "Designed to move",
    body: "Four-way stretch fabrics, tested through every rep, run and stretch.",
  },
  {
    Icon: Truck,
    title: "Free delivery over $50",
    body: "Dispatched within 48 hours and tracked all the way to your door.",
  },
  {
    Icon: RotateCcw,
    title: "30-day returns",
    body: "Not quite right? Send it back within thirty days, no questions asked.",
  },
  {
    Icon: Lock,
    title: "Secure checkout",
    body: "Pay safely by card or Paystack. Your details never touch our servers.",
  },
];

const socials = [
  { href: "https://instagram.com", label: "Instagram" },
  { href: "https://youtube.com", label: "YouTube" },
  { href: "https://x.com", label: "X" },
];

const LOGO_MASK = 'url("/logo/BON%206.png") center / contain no-repeat';

function blockFrom(page: unknown, key: string) {
  const blocks = (page as { simpleBlocks?: { key: string; value?: string }[] } | null)
    ?.simpleBlocks;
  const value = blocks?.find((b) => b.key === key)?.value;
  return typeof value === "string" && value.trim() ? value : undefined;
}

export default function Footer() {
  const [footerLinks, setFooterLinks] = useState(defaultFooterLinks);
  const [tagline, setTagline] = useState(DEFAULT_TAGLINE);
  const [news, setNews] = useState({ headline: DEFAULT_NEWS_HEADLINE, body: DEFAULT_NEWS_BODY });
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    fetch("/api/nav-links")
      .then((r) => (r.ok ? r.json() : []))
      .then((links: (FooterLink & { placement: string })[]) => {
        if (!Array.isArray(links)) return;
        // Each column shows its CMS links, or its defaults until it has some
        setFooterLinks(
          Object.fromEntries(
            COLUMNS.map(([placement, title]) => {
              const fromCms = links.filter((l) => l.placement === placement);
              return [title, fromCms.length ? fromCms : defaultFooterLinks[title]];
            }),
          ),
        );
      })
      .catch(() => {});
    fetch("/api/site-pages/footer")
      .then((r) => (r.ok ? r.json() : null))
      .then((page) => {
        const value = blockFrom(page, "footer_tagline");
        if (value) setTagline(value);
      })
      .catch(() => {});
    // CMS: Home > newsletter_headline / newsletter_body
    fetch("/api/site-pages/home")
      .then((r) => (r.ok ? r.json() : null))
      .then((page) =>
        setNews((n) => ({
          headline: blockFrom(page, "newsletter_headline") ?? n.headline,
          body: blockFrom(page, "newsletter_body") ?? n.body,
        })),
      )
      .catch(() => {});
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-foot-in]", {
        y: 30,
        autoAlpha: 0,
        duration: 1.4,
        stagger: 0.06,
        ease: "expo.out",
        scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
      });
    },
    { scope: ref },
  );

  function toTop() {
    if (lenis) lenis.scrollTo(0, { duration: 2.2 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer ref={ref} data-theme="dark" className="relative border-t border-gold/10">
      {/* Promises */}
      <ul className="gutter grid grid-cols-1 gap-10 py-16 text-center sm:grid-cols-2 md:py-20 lg:grid-cols-4">
        {FEATURES.map(({ Icon, title, body }) => (
          <li key={title} data-foot-in className="mx-auto max-w-[260px] space-y-2.5">
            <Icon size={22} strokeWidth={1.1} className="mx-auto mb-4 opacity-90" />
            <p className="label-sm">{title}</p>
            <p className="para text-[13px] opacity-60">{body}</p>
          </li>
        ))}
      </ul>

      {/* Columns + newsletter */}
      <div className="gutter relative grid grid-cols-2 border-t border-gold/10 md:grid-cols-12">
        {Object.entries(footerLinks).map(([section, links]) => (
          <div
            key={section}
            data-foot-in
            className="space-y-5 border-gold/10 py-10 pr-6 md:col-span-2 md:border-r md:py-14 md:pl-6 md:first:pl-0"
          >
            <h4 className="label-sm">{section}</h4>
            <ul className="space-y-2">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="para text-[13.5px] opacity-60 transition-opacity duration-500 hover:opacity-100"
                  >
                    <Roll>{label}</Roll>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div
          data-foot-in
          className="col-span-2 space-y-5 border-t border-gold/10 py-10 md:col-span-5 md:col-start-8 md:border-t-0 md:py-14"
        >
          <h4 className="label-sm">{news.headline}</h4>
          <p className="para max-w-sm text-[13.5px] opacity-60">{news.body}</p>
          {joined ? (
            <p className="display pt-2 text-[28px]">Thank you. Talk soon.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setJoined(true);
              }}
              className="relative max-w-md"
            >
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="field-line"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="arr-host absolute bottom-2 right-0 flex h-7 w-7 items-center justify-center"
              >
                <Arrow dir="right" />
              </button>
            </form>
          )}
        </div>

        <button
          type="button"
          onClick={toTop}
          aria-label="Back to top"
          className="btn-circle absolute right-[var(--gutter)] top-0 hidden h-14 w-14 -translate-y-1/2 bg-ink md:inline-flex"
        >
          <span className="-rotate-90">
            <Arrow dir="right" />
          </span>
        </button>
      </div>

      {/* Bottom line */}
      <div className="gutter label-sm flex flex-col gap-5 border-t border-gold/10 py-6 text-[12px] md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="Bonvilla home">
            <span
              className="block h-[16px] w-[72px] bg-current"
              style={{ mask: LOGO_MASK, WebkitMask: LOGO_MASK }}
            />
          </Link>
          <span className="hidden h-3 w-px bg-gold/20 md:block" />
          <span className="opacity-55">{tagline}</span>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 opacity-60">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-100"
            >
              <Roll>{s.label}</Roll>
            </a>
          ))}
          <span className="hidden w-4 md:block" />
          {["Privacy", "Terms", "Cookies"].map((item) => (
            <Link key={item} href="#" className="hover:opacity-100">
              <Roll>{item}</Roll>
            </Link>
          ))}
        </div>
        <p className="opacity-45">© {new Date().getFullYear()} Bonvilla</p>
      </div>
    </footer>
  );
}
