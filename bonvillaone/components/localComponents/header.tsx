"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { IMAGERY } from "@/lib/imagery";
import { AuthDialog } from "@/components/localComponents/AuthDialog";
import Roll from "@/components/motion/Roll";
import { whenIntroDone } from "@/components/motion/Intro";

interface Category {
  _id: string;
  name: string;
  slug: string;
  imageUrl?: string;
}
interface UserInfo {
  _id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}
type NavLink = { label: string; href: string };
type Tone = "dark" | "light";

// Shown until links are added under CMS > Content > Header
const defaultLinks: NavLink[] = [
  { label: "New arrivals", href: "/shop?sort=new" },
  { label: "Bestsellers", href: "/shop?sort=bestsellers" },
  { label: "Our story", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const IMAGE_POOL = [
  IMAGERY.studio,
  IMAGERY.lift,
  IMAGERY.core,
  IMAGERY.fabric,
  IMAGERY.street,
  IMAGERY.group,
  IMAGERY.hero,
];

const socials = [
  { href: "https://instagram.com", label: "Instagram" },
  { href: "https://youtube.com", label: "YouTube" },
  { href: "https://x.com", label: "X" },
];

const LOGO_MASK = 'url("/logo/BON%206.png") center / contain no-repeat';

function Logo() {
  return (
    <span
      role="img"
      aria-label="Bonvilla"
      className="block h-[18px] w-[80px] bg-current md:h-[21px] md:w-[94px]"
      style={{ mask: LOGO_MASK, WebkitMask: LOGO_MASK }}
    />
  );
}

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<Tone>("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [cartCount, setCartCount] = useState(0);
  const [links, setLinks] = useState<NavLink[]>(defaultLinks);

  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);

  /* ── data ── */
  useEffect(() => {
    fetch("/api/nav-links?placement=header")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) setLinks(d);
      })
      .catch(() => {});
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setCategories(Array.isArray(d) ? d : []))
      .catch(() => {});
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.user ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const update = () => {
      try {
        const cart = JSON.parse(localStorage.getItem("bon_cart") ?? "[]");
        setCartCount(
          cart.reduce((s: number, i: { quantity: number }) => s + i.quantity, 0),
        );
      } catch {
        setCartCount(0);
      }
    };
    update();
    window.addEventListener("bon_cart_update", update);
    return () => window.removeEventListener("bon_cart_update", update);
  }, []);

  /* ── tone: match whichever section (data-theme) sits under the bar ── */
  useEffect(() => {
    let frame = 0;
    const detect = () => {
      frame = 0;
      setScrolled(window.scrollY > 40);
      const stack = document.elementsFromPoint(window.innerWidth / 2, 36);
      for (const el of stack) {
        if (headerRef.current?.contains(el)) continue;
        const themed = el.closest<HTMLElement>("[data-theme]");
        if (themed) {
          setTone(themed.dataset.theme === "light" ? "light" : "dark");
          return;
        }
      }
      setTone("dark");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(detect);
    };
    schedule();
    // Pages render after navigation: look again once they've painted
    const late = setTimeout(schedule, 300);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(late);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  // Close the menu on navigation (adjusting state during render, not in an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // ...and on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ── bar items settle in once the opening curtain lifts ── */
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = headerRef.current?.querySelectorAll("[data-bar-item]");
      if (!items?.length) return;
      gsap.set(items, { autoAlpha: 0, y: -14 });
      return whenIntroDone(() =>
        gsap.to(items, {
          autoAlpha: 1,
          y: 0,
          duration: 1.3,
          stagger: 0.07,
          delay: 0.5,
          ease: "expo.out",
          clearProps: "transform",
        }),
      );
    },
    { scope: headerRef },
  );

  /* ── full-screen menu ── */
  const shopLinks: NavLink[] = [
    { label: "Shop all", href: "/shop" },
    ...categories.slice(0, 5).map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
  ];
  const menuLinks = [...shopLinks, ...links];
  const menuImages = menuLinks.map(
    (l, i) =>
      categories.find((c) => `/category/${c.slug}` === l.href)?.imageUrl ||
      IMAGE_POOL[i % IMAGE_POOL.length],
  );

  useGSAP(
    () => {
      const el = menuRef.current;
      if (!el) return;
      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .set(el, { visibility: "visible" })
        .fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" },
        )
        .from(
          el.querySelectorAll("[data-menu-link]"),
          { yPercent: 115, duration: 1.3, stagger: 0.045 },
          0.5,
        )
        .from(
          el.querySelector("[data-menu-media]"),
          { clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" },
          0.35,
        )
        .from(
          el.querySelectorAll("[data-menu-foot]"),
          { autoAlpha: 0, y: 14, duration: 1.1, stagger: 0.05 },
          0.8,
        );
    },
    { dependencies: [menuLinks.length] },
  );

  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      tl.timeScale(1).play();
    } else {
      document.body.style.removeProperty("overflow");
      tl.timeScale(1.7).reverse();
    }
  }, [menuOpen]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.reload();
  }

  function openAuth(mode: "login" | "register") {
    setMenuOpen(false);
    setAuthMode(mode);
    setAuthOpen(true);
  }

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const shownTone: Tone = menuOpen ? "dark" : tone;

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-700 ease-[var(--ease-soft)]",
          shownTone === "light" ? "text-ink" : "text-gold",
        )}
      >
        {/* Scrim: keeps the bar legible once content slides beneath it */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 h-[120px] bg-gradient-to-b to-transparent transition-opacity duration-700",
            shownTone === "light" ? "from-gold/90 via-gold/50" : "from-ink/90 via-ink/50",
            scrolled && !menuOpen ? "opacity-100" : "opacity-0",
          )}
        />

        <div className="gutter relative grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center">
          {/* Left */}
          <div className="flex items-center gap-7">
            <button
              type="button"
              data-bar-item
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="label-sm flex items-center gap-2.5"
            >
              <span className="relative block h-[7px] w-[14px]">
                <span
                  className={cn(
                    "absolute left-0 top-0 h-px w-full bg-current transition-transform duration-700 ease-[var(--ease-ui)]",
                    menuOpen && "translate-y-[3px] rotate-45",
                  )}
                />
                <span
                  className={cn(
                    "absolute bottom-0 left-0 h-px bg-current transition-all duration-700 ease-[var(--ease-ui)]",
                    menuOpen ? "w-full -translate-y-[3px] -rotate-45" : "w-[9px]",
                  )}
                />
              </span>
              <Roll>{menuOpen ? "Close" : "Menu"}</Roll>
            </button>
            <Link
              href="/shop"
              data-bar-item
              className="label-sm hidden items-center gap-2 md:flex"
            >
              <Roll>Shop</Roll>
              <span className={cn("pill-tag", shownTone === "light" && "bg-ink text-gold")}>
                New
              </span>
            </Link>
          </div>

          {/* Centre */}
          <Link href="/" aria-label="Bonvilla home" data-bar-item>
            <Logo />
          </Link>

          {/* Right */}
          <div className="flex items-center justify-end gap-7">
            {user ? (
              <div className="group relative hidden md:block" data-bar-item>
                <button type="button" className="label-sm flex items-center gap-2">
                  <Roll>{user.name.split(" ")[0]}</Roll>
                  <span className="text-[9px] opacity-60">▾</span>
                </button>
                <div className="invisible absolute right-0 top-full pt-3 opacity-0 transition-all duration-500 ease-[var(--ease-ui)] group-hover:visible group-hover:opacity-100">
                  <div className="card-frame min-w-[170px] p-2">
                    {isAdmin && (
                      <Link
                        href="/cms"
                        className="label-sm relative z-10 block rounded-md px-3 py-2 hover:bg-frame"
                      >
                        Open CMS
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={logout}
                      className="label-sm relative z-10 block w-full rounded-md px-3 py-2 text-left hover:bg-frame"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                data-bar-item
                onClick={() => openAuth("login")}
                className="label-sm hidden md:block"
              >
                <Roll>Sign in</Roll>
              </button>
            )}
            <Link href="/cart" data-bar-item className="label-sm flex items-center gap-1.5">
              <Roll>Bag</Roll>
              <span className="tabular-nums opacity-80">( {cartCount} )</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Full-screen menu */}
      <div
        id="site-menu"
        ref={menuRef}
        data-theme="dark"
        className="invisible fixed inset-0 z-[45] flex flex-col pt-[var(--header-h)]"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
        aria-hidden={!menuOpen}
      >
        <div className="gutter grid min-h-0 flex-1 gap-10 pb-6 pt-6 md:grid-cols-12 md:pt-10">
          <nav
            aria-label="Site"
            data-lenis-prevent
            className="min-h-0 overflow-y-auto md:col-span-7"
          >
            <ul>
              {menuLinks.map((l, i) => (
                <li key={l.href + l.label} className="overflow-hidden">
                  <Link
                    href={l.href}
                    data-menu-link
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-start gap-4 py-[0.06em]"
                  >
                    <span className="label-sm mt-[0.6em] w-6 text-[11px] tabular-nums opacity-40">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "display text-[clamp(40px,6.2vw,92px)] leading-[1.02] transition-[opacity,transform] duration-700 ease-[var(--ease-ui)] group-hover:translate-x-3",
                        active === i ? "opacity-100" : "opacity-45",
                      )}
                    >
                      {l.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden md:col-span-5 md:block">
            <div
              data-menu-media
              className="card-frame relative ml-auto aspect-[4/5] max-h-[62vh] overflow-hidden"
            >
              {menuImages.map((src, i) => (
                <img
                  key={src + i}
                  src={src}
                  alt=""
                  className={cn(
                    "absolute inset-[5px] h-[calc(100%-10px)] w-[calc(100%-10px)] rounded-[7px] object-cover transition-[opacity,transform] duration-[1.2s] ease-[var(--ease-soft)]",
                    active === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="gutter label-sm flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-gold/15 py-5">
          <div className="flex gap-6" data-menu-foot>
            {user ? (
              <>
                {isAdmin && (
                  <Link href="/cms" className="opacity-70 hover:opacity-100">
                    <Roll>Open CMS</Roll>
                  </Link>
                )}
                <button type="button" onClick={logout} className="opacity-70 hover:opacity-100">
                  <Roll>Sign out</Roll>
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => openAuth("login")}>
                  <Roll>Sign in</Roll>
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("register")}
                  className="opacity-70 hover:opacity-100"
                >
                  <Roll>Create an account</Roll>
                </button>
              </>
            )}
          </div>
          <div className="flex gap-6" data-menu-foot>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="opacity-70 hover:opacity-100"
              >
                <Roll>{s.label}</Roll>
              </a>
            ))}
          </div>
        </div>
      </div>

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        defaultMode={authMode}
        onSuccess={(u) => {
          setUser(u);
          setAuthOpen(false);
          if (u.role === "admin" || u.role === "super_admin")
            window.location.href = "/cms";
        }}
      />
    </>
  );
}
