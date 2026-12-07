// Placeholder editorial photography, used until real imagery is uploaded
// through the CMS (category images, product images, the About image).
const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?w=${w}&auto=format&fit=crop&q=80`;

export const IMAGERY = {
  hero: unsplash("photo-1541534741688-6078c6bfb5c5", 2400),
  lift: unsplash("photo-1624513764372-a4eb7b334c62"),
  core: unsplash("photo-1594381898411-846e7d193883"),
  studio: unsplash("photo-1518611012118-696072aa579a", 2000),
  fabric: unsplash("photo-1506629082955-511b1aa562c8"),
  street: unsplash("photo-1515886657613-9f3515b0c78f"),
  group: unsplash("photo-1518310383802-640c2de311b2", 2000),
};
