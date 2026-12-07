// app/api/seed/route.ts
// Loads the demo catalogue and CMS copy from lib/seed/data.ts.
//
//   POST /api/seed?secret=<SEED_SECRET>              create anything missing, skip what exists
//   POST /api/seed?secret=<SEED_SECRET>&overwrite=1  also update existing records to the seed values
//                                                    (header/footer nav links are replaced)
//   POST /api/seed?secret=<SEED_SECRET>&reset=1      first delete ALL products, categories, CMS pages
//                                                    and nav links, then load the seed fresh.
//                                                    Users and orders are not touched.
//
// Or run `npm run seed` (with `-- --overwrite` or `-- --reset`) while the dev server is up.

import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, Category, Product, SitePage, NavLink } from "@/models/model";
import { SEED_CATEGORIES, SEED_NAV_LINKS, SEED_PAGES, SEED_PRODUCTS } from "@/lib/seed/data";

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get("secret");
  // Refuse when SEED_SECRET is unset too, so a missing env var never opens the route.
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const reset = searchParams.get("reset") === "1";
  const overwrite = !reset && searchParams.get("overwrite") === "1";

  try {
    await connectDB();

    const summary = {
      categories: { cleared: 0, created: 0, updated: 0, skipped: 0 },
      products: { cleared: 0, created: 0, updated: 0, skipped: 0 },
      pages: { cleared: 0, created: 0, updated: 0, skipped: 0 },
      navLinks: { cleared: 0, created: 0, skipped: 0, removed: 0 },
    };

    /* ── Reset: empty the catalogue and CMS collections first ── */
    if (reset) {
      const [products, categories, pages, navLinks] = await Promise.all([
        Product.deleteMany({}),
        Category.deleteMany({}),
        SitePage.deleteMany({}),
        NavLink.deleteMany({}),
      ]);
      summary.products.cleared = products.deletedCount ?? 0;
      summary.categories.cleared = categories.deletedCount ?? 0;
      summary.pages.cleared = pages.deletedCount ?? 0;
      summary.navLinks.cleared = navLinks.deletedCount ?? 0;
    }

    /* ── Categories ── */
    const categoryIds = new Map<string, unknown>();
    for (const { name, slug, description, imageUrl, heroImages } of SEED_CATEGORIES) {
      const doc = { name, slug, description, imageUrl, heroImages, isActive: true };
      const existing = await Category.findOne({ slug: doc.slug });
      if (!existing) {
        const created = await Category.create(doc);
        categoryIds.set(doc.slug, created._id);
        summary.categories.created++;
      } else {
        if (overwrite) {
          await Category.updateOne({ _id: existing._id }, { $set: doc }, { runValidators: true });
          summary.categories.updated++;
        } else {
          summary.categories.skipped++;
        }
        categoryIds.set(doc.slug, existing._id);
      }
    }

    /* ── Products ──
       Inserted in array order with staggered createdAt (one minute apart, newest last),
       so "Newest" sorting puts the items badged "New" first. */
    const now = Date.now();
    for (const [i, { categorySlug, ...product }] of SEED_PRODUCTS.entries()) {
      const category = categoryIds.get(categorySlug);
      if (!category) throw new Error(`Product "${product.slug}" has unknown category "${categorySlug}"`);
      const doc = { ...product, category, isActive: true };

      const existing = await Product.findOne({ slug: doc.slug });
      if (!existing) {
        await Product.create({ ...doc, createdAt: new Date(now - (SEED_PRODUCTS.length - i) * 60_000) });
        summary.products.created++;
      } else if (overwrite) {
        // Unset the badge when the seed has none, so a stale "Sale" doesn't linger.
        const update = doc.badge ? { $set: doc } : { $set: doc, $unset: { badge: 1 } };
        await Product.updateOne({ _id: existing._id }, update, { runValidators: true });
        summary.products.updated++;
      } else {
        summary.products.skipped++;
      }
    }

    /* ── CMS pages (home, header, footer, about, contact, shop, category_<slug>) ── */
    for (const page of SEED_PAGES) {
      const doc = { ...page, blocks: [], published: true };
      const existing = await SitePage.findOne({ slug: page.slug });
      if (!existing) {
        await SitePage.create(doc);
        summary.pages.created++;
      } else if (overwrite) {
        await SitePage.updateOne({ _id: existing._id }, { $set: doc });
        summary.pages.updated++;
      } else {
        summary.pages.skipped++;
      }
    }

    /* ── Navigation ── */
    if (overwrite) {
      const placements = [...new Set(SEED_NAV_LINKS.map((l) => l.placement))];
      const { deletedCount } = await NavLink.deleteMany({ placement: { $in: placements } });
      summary.navLinks.removed = deletedCount ?? 0;
    }
    const orderInPlacement = new Map<string, number>();
    for (const link of SEED_NAV_LINKS) {
      const order = (orderInPlacement.get(link.placement) ?? 0) + 1;
      orderInPlacement.set(link.placement, order);
      const exists = await NavLink.exists({ href: link.href, placement: link.placement });
      if (exists) {
        summary.navLinks.skipped++;
      } else {
        await NavLink.create({ ...link, order, isActive: true });
        summary.navLinks.created++;
      }
    }

    // Report which database was written to (name only, no host or credentials).
    const database = mongoose.connection.name;
    return NextResponse.json({ success: true, database, reset, overwrite, summary });
  } catch (err) {
    console.error("[seed]", err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Seed failed" },
      { status: 500 },
    );
  }
}
