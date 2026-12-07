// lib/seed/data.ts — the demo catalogue and CMS copy loaded by POST /api/seed.
//
// Photography: free-licence photos from Unsplash (https://unsplash.com/license),
// hotlinked from images.unsplash.com as Unsplash asks. Each product uses photos
// from one consistent shoot so the front/back hover swap looks like one garment.
// Swap any URL for your own Cloudinary upload in the CMS once real product
// photography exists.

/** Portrait product shot, cropped to the 4:5 frame the cards and gallery use. */
const shot = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1200&h=1500&fit=crop&q=80&auto=format`;

/** Wide image for full-bleed heroes. */
const wide = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=2400&q=80&auto=format&fit=crop`;

/* ═══════════════════════════
   CATEGORIES
═══════════════════════════ */
export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  heroImages: string[];
  /** CMS page "category_<slug>" shown on the category page */
  content: {
    hero_heading: string;
    hero_sub: string;
    body_title: string;
    body_text: string;
    features: [title: string, sub: string][];
  };
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    name: "Leggings & shorts",
    slug: "leggings",
    description: "High-rise, squat-proof and cut to sculpt.",
    imageUrl: shot("1789111161057-90c5ce12dc21"),
    heroImages: [wide("1609377375722-46264cf88939"), wide("1599447332412-6bc6830c815a")],
    content: {
      hero_heading: "Leggings & shorts",
      hero_sub: "High-rise, squat-proof and cut to sculpt, in lengths for every kind of session.",
      body_title: "Built from the waistband down",
      body_text:
        "Every pair starts with a double-layer waistband that stays where you put it, then a dense, brushed knit that is opaque in every pose. Flatlock seams lie flat against the skin, and a hidden pocket keeps a key or card close.",
      features: [
        ["Squat-proof", "Opaque in every pose"],
        ["No-roll waistband", "Double-layer and high-rise"],
        ["Four-way stretch", "Moves the way you do"],
      ],
    },
  },
  {
    name: "Sports bras",
    slug: "sports-bras",
    description: "Support that holds, from studio flow to high impact.",
    imageUrl: shot("1635862641294-5d3d7438c942"),
    heroImages: [wide("1764971590992-6cb000c079ac")],
    content: {
      hero_heading: "Sports bras",
      hero_sub: "Three levels of support, one standard of comfort. Find the bra made for your training.",
      body_title: "Support, measured",
      body_text:
        "Low-impact bralettes for yoga and recovery, medium support for the studio, and encapsulated high support for running and HIIT. Every style is lined, with removable cups and wide bands that never dig.",
      features: [
        ["Three support levels", "Low, medium and high"],
        ["Removable cups", "Shape on your terms"],
        ["Soft wide bands", "No digging, no slipping"],
      ],
    },
  },
  {
    name: "Tops & layers",
    slug: "tops-and-layers",
    description: "Tanks, long sleeves and jackets made to layer.",
    imageUrl: shot("1788463127405-97ec8fab4840"),
    heroImages: [wide("1754258166811-5a09a47800b4")],
    content: {
      hero_heading: "Tops & layers",
      hero_sub: "Tanks, long sleeves and jackets that take you from warm-up to cool-down.",
      body_title: "Made to layer",
      body_text:
        "Light, breathable tops cut to sit perfectly over our leggings and bras, and soft structured jackets for the walk to and from the studio.",
      features: [
        ["Breathable knits", "Quick-drying and light"],
        ["Cut to layer", "Over every bra we make"],
        ["Thumbholes", "On every long sleeve"],
      ],
    },
  },
  {
    name: "Sets & unitards",
    slug: "sets",
    description: "Matching sets and one-piece unitards, designed as a pair.",
    imageUrl: shot("1790725568051-63b752b03059"),
    heroImages: [wide("1689700672469-0017bfeec930")],
    content: {
      hero_heading: "Sets & unitards",
      hero_sub: "Matching pieces and one-piece unitards, designed together from the first sketch.",
      body_title: "One decision, done",
      body_text:
        "Each set is cut from a single fabric lot, so the colour matches exactly from top to bottom. Wear it together, or split it up and mix it with the rest of your wardrobe.",
      features: [
        ["Exact colour match", "Cut from one fabric lot"],
        ["Mix and match", "Every piece works alone"],
        ["Unitards", "One piece, nothing shifts"],
      ],
    },
  },
  {
    name: "Lounge",
    slug: "lounge",
    description: "Soft, heavyweight layers for the hours between sessions.",
    imageUrl: shot("1663573688938-2b3e7ea2ab33"),
    heroImages: [wide("1698651012755-260434b82711")],
    content: {
      hero_heading: "Lounge",
      hero_sub: "Heavyweight fleece and soft-washed cotton for the hours between sessions.",
      body_title: "The rest is part of it",
      body_text:
        "Recovery deserves the same attention as the workout. Our lounge pieces use a brushed-back heavyweight fleece that gets softer with every wash and holds its shape for years.",
      features: [
        ["Heavyweight fleece", "Brushed for softness"],
        ["Relaxed fit", "Room to move and rest"],
        ["Pre-washed", "No surprises after laundry"],
      ],
    },
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "The quiet essentials: bottles, bags, mats and socks.",
    imageUrl: shot("1763004871583-4183d64096b1"),
    heroImages: [wide("1646239646963-b0b9be56d6b5")],
    content: {
      hero_heading: "Accessories",
      hero_sub: "The quiet essentials that make every session a little easier.",
      body_title: "Small things, done well",
      body_text:
        "A bottle that keeps water cold all day, a duffel that fits a full kit and a pair of shoes, and a mat with grip that holds in a hot room.",
      features: [
        ["Built to last", "Steel, canvas and natural rubber"],
        ["Designed in-house", "To match the collection"],
        ["Easy care", "Wipe clean or machine wash"],
      ],
    },
  },
];

/* ═══════════════════════════
   PRODUCTS
   Listed oldest first: they are inserted in this order, so the last
   ones are the newest under "Sort by: Newest".
═══════════════════════════ */
export interface SeedProduct {
  name: string;
  slug: string;
  categorySlug: string;
  tagline: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  badge?: "Bestseller" | "New" | "Sale";
  sizes: string[];
  colorVariants: { name: string; hex: string; images: string[]; stock: number }[];
  features: string[];
  rating: number;
  reviewCount: number;
  totalOrders: number;
}

const APPAREL = ["XS", "S", "M", "L", "XL"];

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    name: "Sculpt High-Rise Legging",
    slug: "sculpt-high-rise-legging",
    categorySlug: "leggings",
    tagline: "Our signature legging. Sculpts, smooths and stays put.",
    description:
      "Cut from our dense, brushed SculptKnit, the Sculpt legging has a 28-inch inseam, a high double-layer waistband that won't roll and flatlock seams that lie flat against the skin. Squat-proof, sweat-wicking and opaque in every pose.",
    originalPrice: 88,
    discountedPrice: 88,
    badge: "Bestseller",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Onyx",
        hex: "#151314",
        images: [shot("1789111161057-90c5ce12dc21"), shot("1789111161024-14711920a5b0")],
        stock: 140,
      },
    ],
    features: [
      "High-rise, double-layer waistband",
      "Squat-proof, opaque fabric",
      "Hidden key pocket in the waistband",
      "Four-way stretch, 24% elastane",
      "Flatlock seams to prevent chafing",
    ],
    rating: 4.8,
    reviewCount: 1284,
    totalOrders: 3920,
  },
  {
    name: "Contour Sports Bra",
    slug: "contour-sports-bra",
    categorySlug: "sports-bras",
    tagline: "Medium support with a sculpted racerback.",
    description:
      "A medium-support bra with a smooth, bonded underband and a racerback that frees the shoulders. Removable cups, a soft brushed lining and a scooped neckline that sits cleanly under any top.",
    originalPrice: 62,
    discountedPrice: 62,
    badge: "Bestseller",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Stone",
        hex: "#8b8580",
        images: [
          shot("1683848644114-b6f10da3e9e1"),
          shot("1683848644075-82eb557b8623"),
          shot("1683848644827-26d3528c6a9e"),
        ],
        stock: 96,
      },
    ],
    features: [
      "Medium support",
      "Removable cups",
      "Bonded, no-dig underband",
      "Racerback for full shoulder movement",
    ],
    rating: 4.7,
    reviewCount: 846,
    totalOrders: 2710,
  },
  {
    name: "Cloud Oversized Hoodie",
    slug: "cloud-oversized-hoodie",
    categorySlug: "lounge",
    tagline: "Heavyweight fleece, brushed until it feels like a cloud.",
    description:
      "A relaxed, dropped-shoulder hoodie in 420gsm brushed-back fleece. Double-layer hood, ribbed cuffs and hem, and a kangaroo pocket deep enough for a phone and a pair of headphones.",
    originalPrice: 98,
    discountedPrice: 98,
    badge: "Bestseller",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Heather",
        hex: "#c9c7c4",
        images: [shot("1663573688938-2b3e7ea2ab33"), shot("1777140848719-22517bbbe520")],
        stock: 80,
      },
      {
        name: "Cream",
        hex: "#efe6d6",
        images: [shot("1592485641225-bdbadeaa601e"), shot("1526476148966-98bd039463ea")],
        stock: 64,
      },
    ],
    features: [
      "420gsm brushed-back fleece",
      "Relaxed, dropped-shoulder fit",
      "Double-layer hood",
      "Pre-washed to prevent shrinking",
    ],
    rating: 4.9,
    reviewCount: 702,
    totalOrders: 2240,
  },
  {
    name: "Essential Sports Bra",
    slug: "essential-sports-bra",
    categorySlug: "sports-bras",
    tagline: "The everyday bra, in our softest knit.",
    description:
      "Light-to-medium support in a buttery, second-skin knit. A wide elastic band, a classic scoop front and a cross-back that stays put through every stretch and lift.",
    originalPrice: 58,
    discountedPrice: 46,
    badge: "Sale",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Onyx",
        hex: "#151314",
        images: [shot("1791212420653-233f6bf4f8bb"), shot("1596641211273-938aeaf926a9")],
        stock: 120,
      },
      {
        name: "Blush",
        hex: "#e8879c",
        images: [shot("1759476530591-e6d197cc70f7"), shot("1759476530926-f80b01cb6c27")],
        stock: 4,
      },
    ],
    features: [
      "Light-to-medium support",
      "Buttery, second-skin knit",
      "Removable cups",
      "Wide elastic underband",
    ],
    rating: 4.6,
    reviewCount: 538,
    totalOrders: 1960,
  },
  {
    name: "Studio Flex Legging",
    slug: "studio-flex-legging",
    categorySlug: "leggings",
    tagline: "Light, smooth and made for the studio floor.",
    description:
      "A lighter-weight legging with a silky, cool-to-the-touch hand, built for yoga, barre and Pilates. Seamless at the front rise, with a mid-weight waistband that stays flat when you fold forward.",
    originalPrice: 92,
    discountedPrice: 69,
    badge: "Sale",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Mauve",
        hex: "#b98389",
        images: [shot("1606903037631-f09fd0bd74b4"), shot("1606902965551-dce093cda6e7")],
        stock: 58,
      },
    ],
    features: [
      "Lightweight, cool-touch fabric",
      "Seamless front rise",
      "Flat, mid-weight waistband",
      "Ideal for yoga, barre and Pilates",
    ],
    rating: 4.6,
    reviewCount: 418,
    totalOrders: 1610,
  },
  {
    name: "Ribbed Training Tank",
    slug: "ribbed-training-tank",
    categorySlug: "tops-and-layers",
    tagline: "A fitted rib tank that layers over every bra.",
    description:
      "A close-fitting tank in a fine stretch rib, with a high neck and a racer back that sits neatly over our sports bras. Light enough for hot rooms, smart enough for afterwards.",
    originalPrice: 48,
    discountedPrice: 48,
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Onyx",
        hex: "#151314",
        images: [shot("1787089574329-3b6749ced7d6"), shot("1594269807754-7b7926246d65")],
        stock: 110,
      },
    ],
    features: [
      "Fine stretch rib",
      "High neck, racer back",
      "Fitted through the body",
      "Quick-drying",
    ],
    rating: 4.5,
    reviewCount: 287,
    totalOrders: 1180,
  },
  {
    name: "Soft Bralette",
    slug: "soft-bralette",
    categorySlug: "sports-bras",
    tagline: "Low support, all-day comfort.",
    description:
      "A wire-free bralette with a deep V and slim, adjustable straps, for yoga, stretching and every day in between. Fully lined in a soft modal blend.",
    originalPrice: 54,
    discountedPrice: 54,
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Cocoa",
        hex: "#8a5a3c",
        images: [shot("1579454556452-df22791550f8"), shot("1579454566790-f9e5697ddf36")],
        stock: 72,
      },
    ],
    features: ["Low support", "Adjustable straps", "Fully lined", "Wire-free"],
    rating: 4.7,
    reviewCount: 241,
    totalOrders: 890,
  },
  {
    name: "Off-Duty Crew Sweat",
    slug: "off-duty-crew-sweat",
    categorySlug: "lounge",
    tagline: "The sweatshirt you'll reach for first.",
    description:
      "A boxy, slightly cropped crewneck in soft-washed loopback cotton, with a ribbed collar and cuffs. Made to throw on after training and keep on for the rest of the day.",
    originalPrice: 84,
    discountedPrice: 84,
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Oat",
        hex: "#d8d2c8",
        images: [shot("1767451436272-daa71c486b96"), shot("1544143040-1d8fe7d7ab8d")],
        stock: 66,
      },
    ],
    features: [
      "Soft-washed loopback cotton",
      "Boxy, slightly cropped fit",
      "Ribbed collar, cuffs and hem",
    ],
    rating: 4.8,
    reviewCount: 196,
    totalOrders: 760,
  },
  {
    name: "Weekender Duffel",
    slug: "weekender-duffel",
    categorySlug: "accessories",
    tagline: "Fits a full kit, a pair of shoes and a change of plans.",
    description:
      "A structured duffel in water-resistant recycled nylon, with a separate ventilated shoe compartment, an internal zip pocket and a padded, removable shoulder strap.",
    originalPrice: 85,
    discountedPrice: 85,
    sizes: ["One size"],
    colorVariants: [
      {
        name: "Blush",
        hex: "#e7a1b3",
        images: [shot("1774560745344-78667b3594a7"), shot("1768929096123-a346c04ff416")],
        stock: 45,
      },
    ],
    features: [
      "Water-resistant recycled nylon",
      "Ventilated shoe compartment",
      "Removable padded strap",
      "32 litres",
    ],
    rating: 4.8,
    reviewCount: 164,
    totalOrders: 620,
  },
  {
    name: "Insulated Steel Bottle",
    slug: "insulated-steel-bottle",
    categorySlug: "accessories",
    tagline: "Cold for 24 hours, 750 ml at a time.",
    description:
      "Double-wall vacuum-insulated stainless steel keeps water cold all day. A leak-proof lid with a carry loop, a powder-coated grip finish and a mouth wide enough for ice.",
    originalPrice: 38,
    discountedPrice: 38,
    sizes: ["750 ml"],
    colorVariants: [
      {
        name: "Glacier",
        hex: "#7f9bb3",
        images: [shot("1789925941122-8162d3628b47"), shot("1789629445844-f5b8a8abba60")],
        stock: 150,
      },
    ],
    features: [
      "Keeps drinks cold for 24 hours",
      "Leak-proof lid with carry loop",
      "Wide mouth for ice",
      "BPA-free",
    ],
    rating: 4.9,
    reviewCount: 389,
    totalOrders: 1420,
  },
  {
    name: "Studio Grip Mat",
    slug: "studio-grip-mat",
    categorySlug: "accessories",
    tagline: "Natural rubber grip that holds in a hot room.",
    description:
      "A 4 mm natural rubber mat with a polyurethane top layer for grip that improves as you warm up. Cushioned enough for knees, firm enough for balance, and finished with a cotton carry strap.",
    originalPrice: 110,
    discountedPrice: 110,
    sizes: ["One size"],
    colorVariants: [
      {
        name: "Rose",
        hex: "#c97b7b",
        images: [
          shot("1763004871583-4183d64096b1"),
          shot("1767605545968-a102fc151b08"),
          shot("1761971975858-c487bc10daab"),
        ],
        stock: 38,
      },
    ],
    features: [
      "4 mm natural rubber",
      "Polyurethane grip surface",
      "183 x 68 cm",
      "Cotton carry strap included",
    ],
    rating: 4.7,
    reviewCount: 122,
    totalOrders: 410,
  },
  {
    name: "Ankle Sock 3-Pack",
    slug: "ankle-sock-3-pack",
    categorySlug: "accessories",
    tagline: "Cushioned where it counts.",
    description:
      "Three pairs of low-cut training socks with a cushioned sole, arch support and a heel tab that stops them slipping into your shoe.",
    originalPrice: 24,
    discountedPrice: 24,
    sizes: ["S/M", "M/L"],
    colorVariants: [
      {
        name: "Heather",
        hex: "#bdbbb8",
        images: [shot("1789925941294-11e389660df9")],
        stock: 200,
      },
    ],
    features: ["Cushioned sole", "Arch support", "Heel tab", "Pack of three"],
    rating: 4.6,
    reviewCount: 214,
    totalOrders: 1050,
  },
  {
    name: "Pace Training Short",
    slug: "pace-training-short",
    categorySlug: "leggings",
    tagline: "A light, swingy short for runs and HIIT.",
    description:
      "A relaxed training short with a built-in brief, a flat elastic waistband and side splits for a full stride. Quick-drying and light enough to forget you're wearing it.",
    originalPrice: 52,
    discountedPrice: 52,
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Stone",
        hex: "#6f6b68",
        images: [
          shot("1683848644316-5a7ceec8e807"),
          shot("1683848644235-7ac932a8aaea"),
          shot("1683848644087-c3cb69b77d4f"),
        ],
        stock: 84,
      },
    ],
    features: ["Built-in brief", "Side splits for full stride", "Quick-drying", "Back zip pocket"],
    rating: 4.5,
    reviewCount: 173,
    totalOrders: 690,
  },
  {
    name: "Seamless Rib Set",
    slug: "seamless-rib-set",
    categorySlug: "sets",
    tagline: "A long-sleeve crop and legging, knitted in one piece.",
    description:
      "Knitted seamlessly in a sculpting rib, this set pairs a long-sleeve crop with a high-rise legging. Zoned compression where you want it, breathable mesh where you need it.",
    originalPrice: 138,
    discountedPrice: 118,
    badge: "Sale",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Graphite",
        hex: "#3b3a3c",
        images: [shot("1641808895522-d36eff88fee8")],
        stock: 40,
      },
    ],
    features: [
      "Seamless sculpting rib",
      "Zoned compression",
      "Long-sleeve crop and high-rise legging",
      "Thumbholes",
    ],
    rating: 4.7,
    reviewCount: 318,
    totalOrders: 1090,
  },
  {
    name: "Weekend Track Set",
    slug: "weekend-track-set",
    categorySlug: "sets",
    tagline: "A zip track top and flared pant, for every day off.",
    description:
      "A cropped zip track top and a softly flared pant in a smooth, matte jersey with a little stretch. Made for errands, travel and the walk to the studio.",
    originalPrice: 148,
    discountedPrice: 148,
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Navy",
        hex: "#1f2a44",
        images: [
          shot("1768929096134-f45af7839e83"),
          shot("1768929096117-c0b04a7c8fc2"),
          shot("1768929096133-1748d1fe5944"),
        ],
        stock: 52,
      },
    ],
    features: ["Matte stretch jersey", "Cropped zip top", "Flared pant", "Sold as a set"],
    rating: 4.6,
    reviewCount: 98,
    totalOrders: 380,
  },
  {
    name: "Studio Duo Set",
    slug: "studio-duo-set",
    categorySlug: "sets",
    tagline: "A matching bra and short, in our softest studio knit.",
    description:
      "A scoop-neck sports bra and a mid-length bike short, cut from the same soft, matte knit. Medium support up top, a high, smoothing waistband below.",
    originalPrice: 124,
    discountedPrice: 124,
    badge: "Bestseller",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Lavender",
        hex: "#b7a6d9",
        images: [shot("1788463127262-72a78ef9320a"), shot("1788463127375-423984537d89")],
        stock: 70,
      },
    ],
    features: ["Matching bra and bike short", "Medium support", "High, smoothing waistband"],
    rating: 4.8,
    reviewCount: 455,
    totalOrders: 1830,
  },
  {
    name: "Capri 7/8 Legging",
    slug: "capri-7-8-legging",
    categorySlug: "leggings",
    tagline: "Our Sculpt fabric, cropped just above the ankle.",
    description:
      "Everything you love about the Sculpt legging in a 7/8 length that sits just above the ankle, so it works with trainers, slides and everything in between.",
    originalPrice: 78,
    discountedPrice: 78,
    badge: "New",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Onyx",
        hex: "#151314",
        images: [shot("1789110853605-a40828573cda"), shot("1789110853564-23a6b1d206e7")],
        stock: 120,
      },
    ],
    features: [
      "7/8 length, 24-inch inseam",
      "Squat-proof Sculpt fabric",
      "High-rise, no-roll waistband",
      "Hidden key pocket",
    ],
    rating: 4.7,
    reviewCount: 112,
    totalOrders: 940,
  },
  {
    name: "Stride Run Legging",
    slug: "stride-run-legging",
    categorySlug: "leggings",
    tagline: "Light, fast-drying and made to move outdoors.",
    description:
      "A lightweight running legging with a smooth, sweat-wicking face and two deep side pockets that hold a phone without bouncing. Bonded hems sit cleanly at the ankle.",
    originalPrice: 96,
    discountedPrice: 96,
    badge: "New",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Evergreen",
        hex: "#2f6b62",
        images: [
          shot("1706550632308-ff070f4e47e3"),
          shot("1706550632280-208bde7a1a6e"),
          shot("1713201435382-bb915a39be16"),
        ],
        stock: 76,
      },
    ],
    features: [
      "Lightweight, quick-dry fabric",
      "Two deep side phone pockets",
      "Bonded ankle hems",
      "Mid-rise waistband with drawcord",
    ],
    rating: 4.6,
    reviewCount: 64,
    totalOrders: 420,
  },
  {
    name: "Ember High-Support Bra",
    slug: "ember-high-support-bra",
    categorySlug: "sports-bras",
    tagline: "Encapsulated support for running and HIIT.",
    description:
      "Our highest-support bra, with moulded cups that support each side separately, a wide band and padded, adjustable straps that cross at the back. Built for running, jumping and everything with impact.",
    originalPrice: 68,
    discountedPrice: 68,
    badge: "New",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Ember",
        hex: "#e4572e",
        images: [shot("1635862641294-5d3d7438c942"), shot("1635863637085-caaf8653938b")],
        stock: 60,
      },
    ],
    features: [
      "High support",
      "Encapsulated moulded cups",
      "Adjustable padded straps",
      "Hook-and-eye back closure",
    ],
    rating: 4.8,
    reviewCount: 57,
    totalOrders: 480,
  },
  {
    name: "Studio Zip Jacket",
    slug: "studio-zip-jacket",
    categorySlug: "tops-and-layers",
    tagline: "A fitted zip layer for the walk to and from class.",
    description:
      "A slim, cropped zip jacket in our softest brushed knit, with thumbholes, a high collar and a two-way zip. Cut to sit just above the waistband of every legging we make.",
    originalPrice: 118,
    discountedPrice: 118,
    badge: "New",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Blush",
        hex: "#efc6c4",
        images: [shot("1788463127138-01e87414a936")],
        stock: 48,
      },
    ],
    features: ["Brushed stretch knit", "Two-way zip", "Thumbholes", "Cropped, fitted cut"],
    rating: 4.9,
    reviewCount: 41,
    totalOrders: 260,
  },
  {
    name: "Wrap Long Sleeve",
    slug: "wrap-long-sleeve",
    categorySlug: "tops-and-layers",
    tagline: "A ballet-inspired wrap that ties at the waist.",
    description:
      "A cropped long sleeve that wraps and ties at the front, in a fluid, matte stretch knit. Made for barre and Pilates, and for wearing well beyond the studio.",
    originalPrice: 74,
    discountedPrice: 74,
    badge: "New",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Blush",
        hex: "#efc6c4",
        images: [shot("1788463127405-97ec8fab4840"), shot("1788463127341-7f46a8327c12")],
        stock: 54,
      },
    ],
    features: ["Wrap front with waist tie", "Matte stretch knit", "Cropped length", "Thumbholes"],
    rating: 4.8,
    reviewCount: 36,
    totalOrders: 230,
  },
  {
    name: "Halter Unitard",
    slug: "halter-unitard",
    categorySlug: "sets",
    tagline: "One piece, halter neck, nothing to adjust.",
    description:
      "A sculpting one-piece with a halter neck, an open back and contrast piping that traces the body's lines. Built-in shelf support means it can be worn on its own.",
    originalPrice: 110,
    discountedPrice: 110,
    badge: "New",
    sizes: APPAREL,
    colorVariants: [
      {
        name: "Lilac",
        hex: "#9b7fd4",
        images: [shot("1790725568051-63b752b03059"), shot("1790725568042-5bf3ba6e7898")],
        stock: 44,
      },
      {
        name: "Navy",
        hex: "#1f2a44",
        images: [shot("1790725567912-ee93b7dcbea8")],
        stock: 30,
      },
    ],
    features: [
      "One-piece halter design",
      "Built-in shelf support",
      "Contrast piping",
      "Sculpting four-way stretch",
    ],
    rating: 4.9,
    reviewCount: 28,
    totalOrders: 190,
  },
];

/* ═══════════════════════════
   CMS PAGES
═══════════════════════════ */
type Block = { key: string; label: string; type: "text" | "richtext" | "image"; value: string };

export interface SeedPage {
  slug: string;
  title: string;
  kind: "builtin" | "custom";
  simpleBlocks: Block[];
}

const text = (key: string, label: string, value: string): Block => ({ key, label, type: "text", value });
const rich = (key: string, label: string, value: string): Block => ({ key, label, type: "richtext", value });
const image = (key: string, label: string, value: string): Block => ({ key, label, type: "image", value });

export const SEED_PAGES: SeedPage[] = [
  {
    slug: "home",
    title: "Home",
    kind: "builtin",
    simpleBlocks: [
      text("hero_headline", "Hero Headline", "Move with intention."),
      rich(
        "hero_subline",
        "Hero Subline",
        "Premium activewear designed to sculpt, support and elevate your everyday strength.",
      ),
      text("hero_cta", "CTA Button Label", "Shop the collection"),
      text("pillar_1_title", "Pillar 1 Title", "Performance fabric"),
      rich(
        "pillar_1_body",
        "Pillar 1 Body",
        "A four-way stretch knit engineered to move with your body, never against it.",
      ),
      text("pillar_2_title", "Pillar 2 Title", "Shape that stays"),
      rich(
        "pillar_2_body",
        "Pillar 2 Body",
        "Washed two hundred times and still holding its compression and colour.",
      ),
      text("pillar_3_title", "Pillar 3 Title", "Made with care"),
      rich(
        "pillar_3_body",
        "Pillar 3 Body",
        "Recycled fibres, audited workshops and fewer, better pieces.",
      ),
      text("pillar_4_title", "Pillar 4 Title", "Loved by thousands"),
      rich(
        "pillar_4_body",
        "Pillar 4 Body",
        "Nearly every customer tells us she'd buy again, and bring a friend.",
      ),
      text("newsletter_headline", "Newsletter Headline", "Letters from Bonvilla"),
      rich(
        "newsletter_body",
        "Newsletter Body",
        "One short note a month: new pieces, training notes and early access. 10% off your first order when you join.",
      ),
    ],
  },
  {
    slug: "header",
    title: "Header",
    kind: "builtin",
    simpleBlocks: [],
  },
  {
    slug: "footer",
    title: "Footer",
    kind: "builtin",
    simpleBlocks: [
      text("footer_tagline", "Brand Tagline", "Premium activewear for women who move with purpose."),
    ],
  },
  {
    slug: "about",
    title: "About",
    kind: "builtin",
    simpleBlocks: [
      text("about_headline", "Headline", "We exist to elevate."),
      rich(
        "about_body",
        "Story",
        "Bonvilla began with a simple frustration: activewear was either beautiful or built to work, rarely both.\n\nSo we started again from the fabric up. Every piece begins with performance: four-way stretch, squat-proof knits and seams placed where they never dig. Then we refine the cut, the colour and the finish until it is something you want to be seen in.\n\nWe design for the woman who shows up. A 6am class in a studio that is still cold, a lunchtime run, a long walk that turns into a longer one. She deserves pieces that keep up with her.",
      ),
      image("about_image", "Hero Image", wide("1761971975973-cbb3e59263de")),
      text("about_mission", "Mission", "To make women feel unstoppable, in the studio and beyond."),
    ],
  },
  {
    slug: "contact",
    title: "Contact",
    kind: "builtin",
    simpleBlocks: [
      text("contact_email", "Email", "hello@bonvilla.com"),
      text("contact_phone", "Phone", "+44 20 0000 0000"),
      rich("contact_address", "Address", "Bonvilla Ltd\n12 Elmwood Studios\nLondon, EC1A 1BB\nUnited Kingdom"),
      text("contact_hours", "Opening Hours", "Monday to Friday, 9am to 6pm GMT"),
    ],
  },
  {
    slug: "shop",
    title: "Shop",
    kind: "custom",
    simpleBlocks: [
      text("hero_heading", "Hero Heading", "The collection"),
      rich(
        "hero_sub",
        "Hero Subline",
        "Sculpting leggings, supportive bras and easy layers, each one tested through real training.",
      ),
      image("hero_image", "Hero Image", wide("1783841193384-4269c68aa050")),
    ],
  },
  // Editorial copy for each category page (same shape the CMS Categories screen saves)
  ...SEED_CATEGORIES.map(
    (c): SeedPage => ({
      slug: `category_${c.slug}`,
      title: `Category: ${c.name}`,
      kind: "custom",
      simpleBlocks: [
        text("hero_heading", "Hero Heading", c.content.hero_heading),
        rich("hero_sub", "Hero Sub", c.content.hero_sub),
        text("body_title", "Body Title", c.content.body_title),
        rich("body_text", "Body Text", c.content.body_text),
        ...c.content.features.flatMap(([title, sub], i) => [
          text(`feature_${i + 1}_title`, `Feature ${i + 1} Title`, title),
          rich(`feature_${i + 1}_sub`, `Feature ${i + 1} Sub`, sub),
        ]),
      ],
    }),
  ),
];

/* ═══════════════════════════
   NAVIGATION (only routes that exist)
═══════════════════════════ */
export const SEED_NAV_LINKS: {
  label: string;
  href: string;
  placement: "header" | "footer_shop" | "footer_company" | "footer_help";
}[] = [
  { label: "New arrivals", href: "/shop?sort=new", placement: "header" },
  { label: "Bestsellers", href: "/shop?sort=bestsellers", placement: "header" },
  { label: "Our story", href: "/about", placement: "header" },
  { label: "Contact", href: "/contact", placement: "header" },

  { label: "New arrivals", href: "/shop?sort=new", placement: "footer_shop" },
  { label: "Bestsellers", href: "/shop?sort=bestsellers", placement: "footer_shop" },
  { label: "Leggings & shorts", href: "/category/leggings", placement: "footer_shop" },
  { label: "Sports bras", href: "/category/sports-bras", placement: "footer_shop" },
  { label: "Lounge", href: "/category/lounge", placement: "footer_shop" },
  { label: "All products", href: "/shop", placement: "footer_shop" },

  { label: "Our story", href: "/about", placement: "footer_company" },
  { label: "Contact", href: "/contact", placement: "footer_company" },

  { label: "Your bag", href: "/cart", placement: "footer_help" },
  { label: "Contact us", href: "/contact", placement: "footer_help" },
];
