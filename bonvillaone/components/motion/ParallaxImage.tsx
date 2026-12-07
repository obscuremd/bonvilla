"use client";

import Image from "next/image";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  /** Total travel as a % of the image height */
  speed?: number;
  /** Wipe the image in from the bottom when it enters the viewport */
  reveal?: boolean;
  /** Delay before the reveal, in seconds */
  delay?: number;
  children?: React.ReactNode;
}

/**
 * Cover image that drifts slower than the page, optionally wiped in
 * with a clip-path reveal the first time it is seen.
 */
export default function ParallaxImage({
  src,
  alt,
  className,
  imgClassName,
  sizes = "100vw",
  priority,
  speed = 14,
  reveal = false,
  delay = 0,
  children,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const inner = innerRef.current;
      if (!el || !inner || prefersReducedMotion()) return;

      gsap.fromTo(
        inner,
        { yPercent: -speed / 2 },
        {
          yPercent: speed / 2,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

      if (reveal) {
        const tl = gsap.timeline({
          delay,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
        tl.from(el, {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 1.6,
          ease: "expo.inOut",
        }).from(
          inner,
          { scale: 1.35, duration: 2.2, ease: "expo.out" },
          0.15,
        );
      }
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className={cn("relative overflow-hidden", className)}
      style={reveal ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
    >
      <div
        ref={innerRef}
        className="absolute inset-x-0 -top-[10%] -bottom-[10%] will-change-transform"
      >
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className={cn("object-cover", imgClassName)}
          />
        ) : null}
      </div>
      {children}
    </div>
  );
}
