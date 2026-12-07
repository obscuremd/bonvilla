// lib/queries.ts — read-only data access for server-rendered storefront pages.
//
// Pages call these directly instead of fetch()-ing their own /api routes.
// Self-fetching needed NEXT_PUBLIC_APP_URL to point at the right host, failed
// during `next build` (no server running yet) and was cached for up to
// 10 minutes, which is why CMS content often didn't show up.
//
// Every function logs and returns an empty fallback on failure, so a database
// problem shows up in the server log instead of crashing the page.
import "server-only";
import { cache } from "react";
import { connectDB, Category, Product, SitePage } from "@/models/model";

export interface CategoryData {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  heroImages: string[];
  isActive: boolean;
}

export interface SimpleBlockData {
  key: string;
  label?: string;
  type?: "text" | "richtext" | "image";
  value: string;
}

export interface SitePageData {
  slug: string;
  title: string;
  kind: "builtin" | "custom";
  simpleBlocks: SimpleBlockData[];
  blocks: { _id?: string; type: string; order: number; value: Record<string, unknown> }[];
  published: boolean;
}

/** Mongo docs hold ObjectIds and Dates; JSON round-trip makes them plain props. */
function plain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

async function attempt<T>(label: string, fallback: T, run: () => Promise<T>) {
  try {
    await connectDB();
    return await run();
  } catch (err) {
    console.error(`[data] ${label} failed:`, err instanceof Error ? err.message : err);
    return fallback;
  }
}

export function getProducts(
  opts: { sort?: string; limit?: number; categoryId?: string } = {},
): Promise<ProductData[]> {
  return attempt("getProducts", [], async () => {
    const filter: Record<string, unknown> = { isActive: true };
    if (opts.categoryId) filter.category = opts.categoryId;
    const docs = await Product.find(filter)
      .populate("category", "name slug")
      .sort(opts.sort ?? "-createdAt")
      .limit(opts.limit ?? 12)
      .lean();
    return plain<ProductData[]>(docs);
  });
}

export function getCategories(): Promise<CategoryData[]> {
  return attempt("getCategories", [], async () =>
    plain<CategoryData[]>(
      await Category.find({ isActive: true }).sort({ name: 1 }).lean(),
    ),
  );
}

export function getCategoryBySlug(slug: string): Promise<CategoryData | null> {
  return attempt("getCategoryBySlug", null, async () => {
    const doc = await Category.findOne({ slug, isActive: true }).lean();
    return doc ? plain<CategoryData>(doc) : null;
  });
}

/** Cached per request, so generateMetadata and the page share one query. */
export const getSitePage = cache(
  (slug: string): Promise<SitePageData | null> =>
    attempt(`getSitePage(${slug})`, null, async () => {
      const doc = await SitePage.findOne({ slug }).lean();
      return doc ? plain<SitePageData>(doc) : null;
    }),
);

/**
 * Value of a simple CMS block, or undefined when it's missing or blank, so a
 * component's own default text shows instead of an empty heading.
 */
export function blockValue(
  page: Pick<SitePageData, "simpleBlocks"> | null,
  key: string,
): string | undefined {
  const value = page?.simpleBlocks?.find((b) => b.key === key)?.value;
  return value && value.trim() ? value : undefined;
}
