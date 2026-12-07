// scripts/seed.mjs: load the demo catalogue and CMS copy into the database.
//
//   npm run seed                  create anything missing, skip what exists
//   npm run seed -- --overwrite   also reset existing records to the seed values
//   npm run seed -- --reset       delete ALL products, categories, CMS pages and nav links
//                                 first, then load the seed fresh (users and orders are kept)
//
// Needs the dev server running (npm run dev) and SEED_SECRET in .env.local.
// Set SEED_URL to target another host, e.g. SEED_URL=https://staging.example.com.

try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local: fall back to the shell environment.
}

const secret = process.env.SEED_SECRET;
if (!secret) {
  console.error("SEED_SECRET is not set. Add it to .env.local first.");
  process.exit(1);
}

const base = process.env.SEED_URL ?? "http://localhost:3000";
const url = new URL("/api/seed", base);
url.searchParams.set("secret", secret);
if (process.argv.includes("--reset")) url.searchParams.set("reset", "1");
else if (process.argv.includes("--overwrite")) url.searchParams.set("overwrite", "1");

let res;
try {
  res = await fetch(url, { method: "POST" });
} catch {
  console.error(`Could not reach ${base}. Is the dev server running (npm run dev)?`);
  process.exit(1);
}

const body = await res.json().catch(() => ({}));
if (!res.ok || !body.success) {
  console.error(`Seed failed (${res.status}):`, body.error ?? body);
  process.exit(1);
}

const mode = body.reset ? " (reset first)" : body.overwrite ? " (overwrite)" : "";
console.log(`Seeded database "${body.database}" via ${base}${mode}`);
console.table(body.summary);
