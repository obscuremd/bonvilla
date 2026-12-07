import type { Metadata } from "next";
import {
  CatalogueGrid,
  CatalogueHero,
  CatalogueToolbar,
  type SortKey,
} from "@/components/localComponents/Catalogue";
import { blockValue, getCategories, getProducts, getSitePage } from "@/lib/queries";
import { IMAGERY } from "@/lib/imagery";

// Render on every request so CMS edits and new products show up immediately.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop — Bonvilla",
  description: "The full Bonvilla collection: leggings, sports bras and layers made for motion.",
};

const SORTS: Record<SortKey, string> = {
  new: "-createdAt",
  bestsellers: "-totalOrders",
  "price-asc": "discountedPrice",
  "price-desc": "-discountedPrice",
};

const TITLES: Partial<Record<SortKey, string>> = {
  new: "New arrivals",
  bestsellers: "Bestsellers",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const { sort: requested } = await searchParams;
  const sort: SortKey = requested && requested in SORTS ? (requested as SortKey) : "new";

  const [products, categories, page] = await Promise.all([
    getProducts({ sort: SORTS[sort], limit: 60 }),
    getCategories(),
    getSitePage("shop"),
  ]);

  // CMS (optional page "shop"): hero_heading, hero_sub, hero_image
  const title =
    (requested && TITLES[sort]) || blockValue(page, "hero_heading") || "The collection";
  const intro =
    blockValue(page, "hero_sub") ||
    "Sculpting leggings, supportive bras and easy layers, each one tested through real training.";
  const image = blockValue(page, "hero_image") || IMAGERY.studio;

  return (
    <>
      <CatalogueHero title={title} eyebrow="Shop" intro={intro} images={[image]} />
      <CatalogueToolbar
        count={products.length}
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
        sort={sort}
        basePath="/shop"
      />
      <CatalogueGrid products={products} />
    </>
  );
}
