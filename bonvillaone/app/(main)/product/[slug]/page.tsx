"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Heart, Lock, Minus, Plus, RotateCcw, Star, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import ProductShelf from "@/components/localComponents/productShelf";
import { AuthDialog } from "@/components/localComponents/AuthDialog";
import Arrow from "@/components/motion/Arrow";
import Roll from "@/components/motion/Roll";
import { addToCart } from "../../cart/page";

/* ── Gallery: framed photos stacked on desktop, a swipeable strip on mobile ── */
function Gallery({ images, name }: { images: string[]; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const frames = gsap.utils.toArray<HTMLElement>("[data-shot]");
      frames.forEach((frame, i) => {
        const img = frame.querySelector("img");
        const tl = gsap.timeline(
          i === 0
            ? { delay: 0.1 }
            : { scrollTrigger: { trigger: frame, start: "top 88%", once: true } },
        );
        tl.from(frame, { clipPath: "inset(100% 0% 0% 0% round 10px)", duration: 1.5, ease: "expo.inOut" }).from(
          img,
          { scale: 1.3, duration: 2, ease: "expo.out" },
          "<0.3",
        );
      });
    },
    { scope: ref, dependencies: [images.join()], revertOnUpdate: true },
  );

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const onScroll = () => setIndex(Math.round(strip.scrollLeft / strip.clientWidth));
    strip.addEventListener("scroll", onScroll, { passive: true });
    return () => strip.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={ref}>
      <div
        ref={stripRef}
        className="scrollbar-none -mx-[var(--gutter)] flex snap-x snap-mandatory gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:flex-col lg:gap-3 lg:overflow-visible lg:px-0"
      >
        {images.map((src, i) => (
          <div
            key={src + i}
            data-shot
            className="card-frame w-[86vw] shrink-0 snap-center p-[5px] sm:w-[60vw] lg:w-full"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[7px] bg-bone">
              {src ? (
                <img
                  src={src}
                  alt={i === 0 ? name : ""}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
          </div>
        ))}
      </div>
      {images.length > 1 ? (
        <p className="label-sm mt-4 text-center tabular-nums opacity-60 lg:hidden">
          {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </p>
      ) : null}
    </div>
  );
}

/* ── Accordion row (grid-rows trick: animates to the content's real height) ── */
function Accordion({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-gold/15">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="label-sm flex w-full items-center justify-between py-4 text-left"
      >
        <Roll>{title}</Roll>
        <span className="relative h-3 w-3">
          <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
          <span
            className={cn(
              "absolute inset-y-0 left-1/2 w-px bg-current transition-transform duration-700 ease-[var(--ease-ui)]",
              open && "rotate-90 scale-y-0",
            )}
          />
        </span>
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-ui)]",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="para pb-5 text-[13.5px] opacity-70">{children}</div>
        </div>
      </div>
    </div>
  );
}

const PROMISES = [
  { Icon: Truck, label: "Free delivery", sub: "Over $50" },
  { Icon: RotateCcw, label: "30-day returns", sub: "No questions" },
  { Icon: Lock, label: "Secure checkout", sub: "Card or Paystack" },
];

/* ── Product page ── */
export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const infoRef = useRef<HTMLDivElement>(null);

  const [product, setProduct] = useState<ProductData | null>(null);
  const [related, setRelated] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);
  const [colorIdx, setColorIdx] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [loved, setLoved] = useState(false);
  const [added, setAdded] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [openRow, setOpenRow] = useState<string | null>("details");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setIsLoggedIn(!!d?.user))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!params?.slug) return;
    fetch(`/api/products?slug=${params.slug}&limit=1`)
      .then((r) => r.json())
      .then((d) => {
        const p = d.products?.[0] ?? null;
        setProduct(p);
        const catId = typeof p?.category === "object" ? p.category?._id : p?.category;
        // Products whose category was deleted have none to match on
        if (p && catId) {
          fetch(`/api/products?category=${catId}&limit=6`)
            .then((r) => (r.ok ? r.json() : { products: [] }))
            .then((d2) =>
              setRelated((d2.products ?? []).filter((x: ProductData) => x._id !== p._id)),
            )
            .catch(() => {});
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params?.slug]);

  /* Info column settles in once the product has loaded */
  useGSAP(
    (_, contextSafe) => {
      const root = infoRef.current;
      if (!root || !product || prefersReducedMotion()) return;
      gsap.from("[data-pd-in]", { y: 26, autoAlpha: 0, duration: 1.3, stagger: 0.06, delay: 0.2, ease: "expo.out" });
      const split = contextSafe!(() => {
        const s = SplitText.create(root.querySelector("[data-pd-title]"), {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
        });
        gsap.from(s.lines, { yPercent: 115, duration: 1.6, stagger: 0.1, ease: "expo.out" });
      });
      document.fonts.ready.then(split);
      // Gallery height changed: re-measure the triggers below it
      requestAnimationFrame(() => ScrollTrigger.refresh());
    },
    { scope: infoRef, dependencies: [product?._id] },
  );

  if (loading)
    return (
      <div data-theme="dark" className="gutter grid gap-10 pb-24 pt-[calc(var(--header-h)+1.5rem)] lg:grid-cols-12">
        <div className="aspect-[4/5] animate-pulse rounded-[10px] bg-ink-soft lg:col-span-7" />
        <div className="space-y-5 lg:col-span-4 lg:col-start-9">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-6 animate-pulse rounded bg-ink-soft"
              style={{ width: `${80 - i * 9}%` }}
            />
          ))}
        </div>
      </div>
    );

  if (!product)
    return (
      <div data-theme="dark" className="gutter flex min-h-[80svh] flex-col items-center justify-center text-center">
        <p className="display text-[clamp(52px,8vw,120px)]">Not found</p>
        <p className="para mt-4 max-w-[34ch] opacity-60">
          This piece has moved on. The rest of the collection is still here.
        </p>
        <Link href="/shop" className="btn-pill mt-8">
          <Roll>Back to the shop</Roll>
          <Arrow />
        </Link>
      </div>
    );

  const color = product.colorVariants[colorIdx] ?? { name: "", hex: "#000", images: [], stock: 0 };
  const discount =
    product.originalPrice > product.discountedPrice
      ? Math.round(((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100)
      : 0;
  const category = typeof product.category === "object" ? product.category : null;

  function handleAddToBag() {
    if (!size || !product) return;
    if (!isLoggedIn) {
      setAuthOpen(true);
      return;
    }
    addToCart({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      category: category?.name ?? "",
      color: color.name,
      colorHex: color.hex,
      size,
      imageUrl: color.images?.[0] ?? "",
      unitPrice: product.discountedPrice,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  const toggle = (key: string) => setOpenRow((k) => (k === key ? null : key));

  return (
    <div data-theme="dark">
      <div className="gutter grid items-start gap-10 pb-24 pt-[calc(var(--header-h)+1.5rem)] lg:grid-cols-12 lg:gap-12 lg:pb-36">
        <div className="lg:col-span-7">
          <Gallery
            key={colorIdx}
            images={color.images?.length ? color.images : [""]}
            name={product.name}
          />
        </div>

        <div
          ref={infoRef}
          className="space-y-8 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-5 lg:pl-6 xl:col-span-4 xl:col-start-9 xl:pl-0"
        >
          <nav data-pd-in aria-label="Breadcrumb" className="label-sm flex gap-2 opacity-60">
            <Link href="/shop" className="hover:opacity-100">
              <Roll>Shop</Roll>
            </Link>
            {category?.slug ? (
              <>
                <span>/</span>
                <Link href={`/category/${category.slug}`} className="hover:opacity-100">
                  <Roll>{category.name}</Roll>
                </Link>
              </>
            ) : null}
          </nav>

          <div className="space-y-4">
            {product.badge ? (
              <span data-pd-in className="pill-tag">
                {product.badge}
              </span>
            ) : null}
            <h1 data-pd-title className="display text-[clamp(48px,5vw,84px)] leading-[0.9]">
              {product.name}
            </h1>
            {product.tagline ? (
              <p data-pd-in className="para text-[15px] opacity-70">
                {product.tagline}
              </p>
            ) : null}
          </div>

          <div data-pd-in className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="display text-[44px] leading-none tabular-nums">
                ${product.discountedPrice}
              </span>
              {discount > 0 ? (
                <>
                  <span className="label-sm line-through opacity-45">${product.originalPrice}</span>
                  <span className="pill-tag">Save {discount}%</span>
                </>
              ) : null}
            </div>
            {product.reviewCount ? (
              <div className="label-sm flex items-center gap-2">
                <span className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={11}
                      strokeWidth={1.4}
                      className={i < Math.round(product.rating) ? "fill-current" : "opacity-30"}
                    />
                  ))}
                </span>
                <span className="opacity-60 tabular-nums">
                  {product.rating} ({product.reviewCount})
                </span>
              </div>
            ) : null}
          </div>

          {/* Colour */}
          <div data-pd-in className="space-y-3 border-t border-gold/15 pt-6">
            <p className="label-sm flex justify-between">
              <span className="opacity-60">Colour</span>
              <span>{color.name}</span>
            </p>
            <div className="flex gap-3">
              {product.colorVariants.map((v, i) => (
                <button
                  key={v.name + i}
                  type="button"
                  title={v.name}
                  aria-label={v.name}
                  aria-pressed={colorIdx === i}
                  onClick={() => {
                    setColorIdx(i);
                    setSize(null);
                  }}
                  className={cn(
                    "h-7 w-7 rounded-full ring-1 ring-offset-[3px] ring-offset-ink transition-all duration-500 ease-[var(--ease-ui)]",
                    colorIdx === i ? "ring-gold" : "ring-gold/0 hover:ring-gold/40",
                  )}
                  style={{ backgroundColor: v.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size */}
          <div data-pd-in className="space-y-3">
            <p className="label-sm flex justify-between">
              <span className="opacity-60">Size</span>
              <button type="button" onClick={() => setOpenRow("fit")} className="link-lux">
                Size guide
              </button>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={cn(
                    "btn-pill h-10 min-w-12 px-4",
                    size !== s && "btn-pill--ghost opacity-75 hover:opacity-100",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            {color.stock > 0 && color.stock <= 5 ? (
              <p className="label-sm text-[12.5px] opacity-70">
                Only {color.stock} left in this colour.
              </p>
            ) : null}
          </div>

          {/* Quantity + add */}
          <div data-pd-in className="flex items-center gap-2">
            <div className="flex h-[52px] items-center rounded-full ring-1 ring-gold/30">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="flex h-full w-11 items-center justify-center opacity-70 hover:opacity-100"
              >
                <Minus size={13} />
              </button>
              <span className="label-sm w-6 text-center tabular-nums">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty(qty + 1)}
                className="flex h-full w-11 items-center justify-center opacity-70 hover:opacity-100"
              >
                <Plus size={13} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddToBag}
              aria-disabled={!size}
              className={cn("btn-pill btn-pill--lg flex-1", !size && "opacity-50")}
            >
              <Roll>{added ? "Added to bag" : size ? "Add to bag" : "Select a size"}</Roll>
              {size && !added ? <span aria-hidden>+</span> : null}
            </button>
            <button
              type="button"
              aria-label={loved ? "Remove from saved" : "Save for later"}
              aria-pressed={loved}
              onClick={() => setLoved(!loved)}
              className={cn("btn-circle h-[52px] w-[52px]", loved && "bg-gold text-ink")}
            >
              <Heart size={15} strokeWidth={1.5} fill={loved ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Promises */}
          <ul data-pd-in className="grid grid-cols-3 border-y border-gold/15">
            {PROMISES.map(({ Icon, label, sub }) => (
              <li
                key={label}
                className="space-y-1 border-gold/15 py-4 text-center [&:not(:last-child)]:border-r"
              >
                <Icon size={15} strokeWidth={1.2} className="mx-auto mb-2 opacity-80" />
                <p className="label-sm text-[12px]">{label}</p>
                <p className="label-sm text-[11.5px] opacity-50">{sub}</p>
              </li>
            ))}
          </ul>

          {/* Details */}
          <div data-pd-in>
            <Accordion title="Product details" open={openRow === "details"} onToggle={() => toggle("details")}>
              <p className="mb-3">{product.description}</p>
              {product.features?.length ? (
                <ul className="space-y-1.5">
                  {product.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span aria-hidden className="opacity-60">—</span>
                      {f}
                    </li>
                  ))}
                </ul>
              ) : null}
            </Accordion>
            <Accordion title="Size & fit" open={openRow === "fit"} onToggle={() => toggle("fit")}>
              Our model is 5&apos;8&quot; and wears size S. Fits true to size with a compressive
              feel. If you&apos;re between sizes, size up for a relaxed fit.
            </Accordion>
            <Accordion title="Care" open={openRow === "care"} onToggle={() => toggle("care")}>
              Machine wash cold (30°C) on a gentle cycle. Lay flat to dry. Do not tumble dry,
              bleach or iron.
            </Accordion>
            <Accordion title="Delivery & returns" open={openRow === "delivery"} onToggle={() => toggle("delivery")}>
              Standard delivery in 3–5 business days. Free returns within 30 days, unworn with
              tags attached.
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <ProductShelf
          title="You may also love"
          label="Recommended"
          products={related}
          className="border-t border-gold/10 py-24 md:py-36"
        />
      ) : null}

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        defaultMode="login"
        onSuccess={() => {
          setIsLoggedIn(true);
          setAuthOpen(false);
        }}
      />
    </div>
  );
}
