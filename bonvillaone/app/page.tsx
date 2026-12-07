// app/page.tsx
import ProductShelf from "@/components/localComponents/productShelf";
import Hero from "@/screens/HomeScreen/Hero";
import {
  Atelier,
  Closing,
  CollectionScroll,
  Story,
  Testimonials,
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
  const [trending, recommended, categories, homePage, aboutPage] = await Promise.all([
    getProducts({ sort: "-totalOrders", limit: 10 }),
    getProducts({ sort: "-createdAt", limit: 12 }),
    getCategories(),
    getSitePage("home"),
    getSitePage("about"),
  ]);

  // Pillars become the chapters of the opening story (CMS: pillar_N_title / pillar_N_body)
  const pillars = [1, 2, 3, 4].map((n) => ({
    title: sb(homePage, `pillar_${n}_title`),
    body: sb(homePage, `pillar_${n}_body`),
  }));

  return (
    <>
      {/* CMS: hero_headline, hero_subline, hero_cta + pillars */}
      <Hero
        headline={sb(homePage, "hero_headline")}
        subline={sb(homePage, "hero_subline")}
        ctaLabel={sb(homePage, "hero_cta")}
        chapters={pillars}
      />

      {/* CMS: About > about_mission, about_body, about_image */}
      <Story
        statement={sb(aboutPage, "about_mission")}
        body={sb(aboutPage, "about_body")}
        image={sb(aboutPage, "about_image")}
      />

      <CollectionScroll products={trending.length ? trending : recommended} />

      <Atelier categories={categories} />

      <ProductShelf
        title="New arrivals"
        label="Just landed"
        products={recommended}
        href="/shop?sort=new"
        filters
        className="pb-28 md:pb-40"
      />

      <Testimonials />

      <Closing />
    </>
  );
}
