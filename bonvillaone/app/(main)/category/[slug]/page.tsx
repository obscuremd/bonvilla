import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CatalogueGrid,
  CatalogueHero,
  CatalogueToolbar,
  type SortKey,
} from "@/components/localComponents/Catalogue";
import Reveal from "@/components/motion/Reveal";
import {
  blockValue,
  getCategories,
  getCategoryBySlug,
  getProducts,
  getSitePage,
} from "@/lib/queries";

// Render on every request so CMS edits show up immediately.
export const dynamic = "force-dynamic";

const SORTS: Record<SortKey, string> = {
  new: "-createdAt",
  bestsellers: "-totalOrders",
  "price-asc": "discountedPrice",
  "price-desc": "-discountedPrice",
};

const HERO_FALLBACKS: Record<string, string> = {
  leggings:
    "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=2000&auto=format&fit=crop&q=80",
  "sports-bras":
    "https://images.unsplash.com/photo-1594381898411-846e7d193883?w=2000&auto=format&fit=crop&q=80",
  default:
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=2000&auto=format&fit=crop&q=80",
};

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  return category
    ? { title: `${category.name} — Bonvilla`, description: category.description }
    : { title: "Bonvilla" };
}

export default async function CategoryPage({
  params,
  searchParams,
}: Params & { searchParams: Promise<{ sort?: string }> }) {
  const [{ slug }, { sort: requested }] = await Promise.all([params, searchParams]);
  const sort: SortKey = requested && requested in SORTS ? (requested as SortKey) : "new";

  const [category, content, categories] = await Promise.all([
    getCategoryBySlug(slug),
    getSitePage(`category_${slug}`),
    getCategories(),
  ]);
  if (!category) notFound();

  const products = await getProducts({ categoryId: category._id, sort: SORTS[sort], limit: 60 });

  /* ── Content from CMS (page "category_<slug>"), with fallbacks ── */
  const block = (key: string, fallback: string) => blockValue(content, key) ?? fallback;
  const heroImages = category.heroImages?.length
    ? category.heroImages
    : [category.imageUrl || HERO_FALLBACKS[slug] || HERO_FALLBACKS.default];
  const heading = block("hero_heading", category.name);
  const sub = block(
    "hero_sub",
    category.description ||
      `Our ${category.name.toLowerCase()}, designed to sculpt, support and elevate.`,
  );
  const bodyTitle = block("body_title", `The ${category.name} edit`);
  const bodyText = block(
    "body_text",
    `Each piece in our ${category.name.toLowerCase()} range is cut from premium four-way stretch fabric, engineered for performance and finished to look effortlessly refined.`,
  );
  const features = [1, 2, 3].map((n, i) => ({
    title: block(`feature_${n}_title`, ["4-way stretch", "Shape retention", "Squat-proof"][i]),
    sub: block(`feature_${n}_sub`, ["Moves with you", "Wash after wash", "Engineered to perform"][i]),
  }));

  return (
    <>
      <CatalogueHero title={heading} eyebrow="Category" intro={sub} images={heroImages} />
      <CatalogueToolbar
        count={products.length}
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
        activeSlug={slug}
        sort={sort}
        basePath={`/category/${slug}`}
      />
      <CatalogueGrid products={products} />

      {/* The edit: CMS body_title, body_text, feature_N_title/sub */}
      <section data-theme="light" className="gutter py-24 md:py-36">
        <Reveal className="grid gap-12 md:grid-cols-12">
          <h2 data-reveal className="display text-[clamp(48px,6vw,104px)] md:col-span-6">
            {bodyTitle}
          </h2>
          <p
            data-reveal
            className="para indent-first self-end text-[15px] md:col-span-5 md:col-start-8 md:text-[16px]"
          >
            {bodyText}
          </p>
        </Reveal>
        <Reveal className="mt-16 grid gap-px overflow-hidden rounded-[10px] bg-ink/10 sm:grid-cols-3 md:mt-24">
          {features.map((f, i) => (
            <div key={i} data-reveal className="space-y-2 bg-gold p-6 md:p-8">
              <p className="label-sm tabular-nums opacity-50">{String(i + 1).padStart(2, "0")}</p>
              <p className="display text-[34px] leading-none">{f.title}</p>
              <p className="label-sm opacity-60">{f.sub}</p>
            </div>
          ))}
        </Reveal>
      </section>
    </>
  );
}
