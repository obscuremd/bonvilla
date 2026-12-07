"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthDialog } from "@/components/localComponents/AuthDialog";
import Roll from "@/components/motion/Roll";
import { addToCart } from "@/app/(main)/cart/page";

interface ProductCardProps {
  product: ProductData;
  /** "rail" cards have a fixed width for horizontal shelves; "grid" cards fill their cell */
  variant?: "rail" | "grid";
  className?: string;
}

const RAIL_WIDTH = "w-[72vw] shrink-0 sm:w-[44vw] md:w-[32vw] lg:w-[25vw] xl:w-[22vw]";

/**
 * Peach card with a thin inset frame: photo on top, name and price centred
 * beneath. Hover swaps to the second photo and offers a quick add.
 */
export default function ProductCard({
  product,
  variant = "rail",
  className,
}: ProductCardProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [wishlist, setWishlist] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");

  const width = variant === "rail" ? RAIL_WIDTH : "w-full";

  if (!product?.colorVariants?.length) {
    return (
      <div className={cn("card-frame p-[5px]", width, className)}>
        <div className="aspect-[4/5] w-full animate-pulse rounded-[7px] bg-bone" />
        <div className="mx-auto my-4 h-3 w-1/2 rounded bg-bone" />
      </div>
    );
  }

  const colour = product.colorVariants[variantIdx] ?? product.colorVariants[0];
  const images = colour.images?.filter(Boolean) ?? [];
  const [front, back] = images;
  const href = `/product/${product.slug}`;
  const discount =
    product.originalPrice > product.discountedPrice
      ? Math.round(
          ((product.originalPrice - product.discountedPrice) / product.originalPrice) * 100,
        )
      : 0;
  const categoryName =
    typeof product.category === "object" ? product.category?.name : undefined;

  async function quickAdd() {
    if (state !== "idle") return;
    setState("adding");
    // Only ask who's signed in when it matters, not once per card on load
    const me = await fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    if (!me?.user) {
      setState("idle");
      setAuthOpen(true);
      return;
    }
    addToCart({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      category: categoryName ?? "",
      color: colour.name,
      colorHex: colour.hex,
      size: product.sizes?.[0] ?? "One Size",
      imageUrl: front ?? "",
      unitPrice: product.discountedPrice,
      quantity: 1,
    });
    setState("added");
    setTimeout(() => setState("idle"), 1800);
  }

  return (
    <article data-card className={cn("group card-frame p-[5px]", width, className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[7px] bg-bone">
        <Link href={href} aria-label={product.name} className="absolute inset-0 block">
          {front ? (
            <img
              src={front}
              alt={product.name}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.04]",
                back && "group-hover:opacity-0",
              )}
            />
          ) : null}
          {back ? (
            <img
              src={back}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 h-full w-full scale-[1.08] object-cover opacity-0 transition-[transform,opacity] duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-100 group-hover:opacity-100"
            />
          ) : null}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex gap-1.5">
          {product.badge ? <span className="pill-tag">{product.badge}</span> : null}
          {discount > 0 ? (
            <span className="pill-tag bg-ink text-gold">−{discount}%</span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setWishlist((v) => !v)}
          aria-pressed={wishlist}
          aria-label={wishlist ? "Remove from saved" : "Save for later"}
          className={cn(
            "absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-gold/90 text-ink backdrop-blur transition-all duration-700 ease-[var(--ease-ui)]",
            wishlist
              ? "opacity-100"
              : "md:-translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100",
          )}
        >
          <Heart size={13} strokeWidth={1.5} fill={wishlist ? "currentColor" : "none"} />
        </button>

        {/* Quick add rises from the bottom edge on hover */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition-all duration-700 ease-[var(--ease-ui)] group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 md:block">
          <button type="button" onClick={quickAdd} className="btn-pill btn-pill--dark w-full">
            <Roll>
              {state === "added" ? "Added to bag" : state === "adding" ? "Adding…" : "Quick add"}
            </Roll>
            <span aria-hidden>+</span>
          </button>
        </div>
      </div>

      <div className="px-3 pb-3 pt-3.5 text-center">
        <Link href={href} className="block">
          <h3 className="label-sm truncate text-[13.5px]">{product.name}</h3>
          <p className="label-sm mt-0.5 tabular-nums opacity-60">
            ${product.discountedPrice}
            {discount > 0 ? (
              <span className="ml-2 line-through opacity-60">${product.originalPrice}</span>
            ) : null}
          </p>
        </Link>
        {product.colorVariants.length > 1 ? (
          <div className="mt-2.5 flex items-center justify-center gap-2">
            {product.colorVariants.map((v, i) => (
              <button
                key={v.name + i}
                type="button"
                title={v.name}
                aria-label={`Show ${v.name}`}
                onClick={() => setVariantIdx(i)}
                className={cn(
                  "h-2.5 w-2.5 rounded-full ring-1 ring-offset-2 ring-offset-gold transition-all duration-300",
                  i === variantIdx ? "ring-ink/70" : "ring-transparent hover:ring-ink/30",
                )}
                style={{ backgroundColor: v.hex }}
              />
            ))}
          </div>
        ) : null}
      </div>

      {authOpen ? (
        <AuthDialog
          open={authOpen}
          onOpenChange={setAuthOpen}
          defaultMode="login"
          onSuccess={() => {
            setAuthOpen(false);
            quickAdd();
          }}
        />
      ) : null}
    </article>
  );
}
