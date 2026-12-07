// app/page.tsx
import ProductShelf from "@/components/localComponents/productShelf";
import Hero from "@/screens/HomeScreen/Hero";
import {
  BrandPillars,
  CategoryStrip,
  EditorialFeature,
  NewsletterCTA,
  ReviewsStrip,
} from "@/screens/HomeScreen/HomeCard";
import {
  blockValue as sb,
  getCategories,
  getProducts,
  getSitePage,
} from "@/lib/queries";

// Render on every request so CMS edits show up immediately.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [trending, recommended, categories, homePage] = await Promise.all([
    getProducts({ sort: "-totalOrders", limit: 10 }),
    getProducts({ sort: "-createdAt", limit: 10 }),
    getCategories(),
    getSitePage("home"),
  ]);

  return (
    <div className="min-h-screen flex flex-col gap-20 md:gap-28">
      {/* Hero — reads hero_headline, hero_subline, hero_cta from simpleBlocks */}
      <Hero
        headline={sb(homePage, "hero_headline")}
        subline={sb(homePage, "hero_subline")}
        ctaLabel={sb(homePage, "hero_cta")}
      />

      <CategoryStrip categories={categories} />

      <ProductShelf
        title="Trending Now"
        label="What's Hot"
        products={trending}
      />

      <EditorialFeature />

      <ProductShelf
        title="Made for You"
        label="Recommended"
        products={recommended}
      />

      {/* BrandPillars — reads pillar_N_title / pillar_N_body from simpleBlocks */}
      <BrandPillars
        pillar1Title={sb(homePage, "pillar_1_title")}
        pillar1Body={sb(homePage, "pillar_1_body")}
        pillar2Title={sb(homePage, "pillar_2_title")}
        pillar2Body={sb(homePage, "pillar_2_body")}
        pillar3Title={sb(homePage, "pillar_3_title")}
        pillar3Body={sb(homePage, "pillar_3_body")}
        pillar4Title={sb(homePage, "pillar_4_title")}
        pillar4Body={sb(homePage, "pillar_4_body")}
      />

      <ReviewsStrip />

      {/* NewsletterCTA — reads newsletter_headline / newsletter_body */}
      <NewsletterCTA
        headline={sb(homePage, "newsletter_headline")}
        body={sb(homePage, "newsletter_body")}
      />
    </div>
  );
}
