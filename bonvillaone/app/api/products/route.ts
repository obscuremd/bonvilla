// app/api/products/route.ts
// ══════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { connectDB, Product } from "@/models/model";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const page = Number(searchParams.get("page") ?? 1);
  const limit = Number(searchParams.get("limit") ?? 20);
  const sort = searchParams.get("sort") ?? "-createdAt";
  const slug = searchParams.get("slug");
  // cms=true means return all products regardless of isActive
  const cmsMode = searchParams.get("cms") === "true";

  const filter: Record<string, unknown> = cmsMode ? {} : { isActive: true };
  if (category) filter.category = category;
  if (slug) filter.slug = slug;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return NextResponse.json({
    products,
    total,
    page,
    pages: Math.ceil(total / limit),
  });
}

// POST — create a product from the CMS (this handler had been deleted, so
// every "Add product" failed with 405)
export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json().catch(() => null);
  if (!body || typeof body.name !== "string" || !body.name.trim())
    return NextResponse.json({ message: "Name is required" }, { status: 400 });

  const base =
    body.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "product";
  // Two products with the same name get "-2", "-3"... instead of a 500
  let slug = base;
  for (let n = 2; await Product.exists({ slug }); n++) slug = `${base}-${n}`;

  try {
    const product = await Product.create({ ...body, slug });
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.name === "ValidationError")
      return NextResponse.json({ message: err.message }, { status: 400 });
    console.error("[products] create failed:", err);
    return NextResponse.json({ message: "Could not save product" }, { status: 500 });
  }
}
