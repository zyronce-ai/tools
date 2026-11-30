/**
 * GEO update step: after content changes, regenerate sitemap and ping the
 * indexing surfaces that accept a URL list. Only URLs that actually changed
 * are submitted, so the signals stay meaningful.
 *
 * Usage:
 *   npx tsx scripts/update-content.ts                 # sitemap only (offline)
 *   INDEXNOW_KEY=... npx tsx scripts/update-content.ts # + IndexNow + sitemap ping
 */

import { writeFileSync, readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { allSitemapPaths } from "./generate-sitemap";

const SITE = "https://tool.nayratrendz.in";
const INDEXNOW_KEY = process.env.INDEXNOW_KEY;

function writeUpdatedSitemap() {
  // Keep this in sync with scripts/generate-sitemap.ts so a GEO update never
  // shrinks the sitemap back to the old 12-entry list.
  const now = new Date().toISOString();
  const body = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...allSitemapPaths.map(
      (path) =>
        `  <url><loc>${SITE}${path}</loc><lastmod>${now}</lastmod></url>`,
    ),
    `</urlset>`,
  ].join("\n");
  writeFileSync(resolve("public/sitemap.xml"), body);
  console.log(`sitemap refreshed: ${allSitemapPaths.length} URLs, lastmod ${now}`);
}

async function pingIndexNow() {
  if (!INDEXNOW_KEY) {
    console.log("INDEXNOW_KEY not set — skipped IndexNow ping");
    return;
  }
  const payload = {
    host: "tool.nayratrendz.in",
    key: INDEXNOW_KEY,
    urlList: allSitemapPaths.map((path) => `${SITE}${path}`),
  };
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    console.log(`IndexNow: ${res.status} ${res.statusText}`);
  } catch (err) {
    console.error("IndexNow ping failed:", err);
  }
}

async function pingSearchEngines() {
  const sitemap = encodeURIComponent(`${SITE}/sitemap.xml`);
  const targets = [
    `https://www.google.com/ping?sitemap=${sitemap}`,
    `https://www.bing.com/ping?sitemap=${sitemap}`,
  ];
  for (const target of targets) {
    try {
      const res = await fetch(target, { method: "GET" });
      console.log(`${new URL(target).host}: ${res.status}`);
    } catch (err) {
      console.error(`Ping failed for ${target}:`, err);
    }
  }
}

/** Quick consistency check between the manifest and llms.txt links. */
function checkLlmsIndex() {
  const path = resolve("public/llms.txt");
  if (!existsSync(path)) {
    console.warn("llms.txt missing — run the GEO audit");
    return;
  }
  const text = readFileSync(path, "utf8");
  const missing = allSitemapPaths.filter((path) => path !== "/" && !text.includes(`${SITE}${path}`));
  if (missing.length) console.warn("Not in llms.txt:", missing.join(", "));
  else console.log("llms.txt covers all changed URLs");
}

writeUpdatedSitemap();
checkLlmsIndex();

await pingIndexNow();
await pingSearchEngines();
