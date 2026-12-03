import { writeFileSync } from "fs";
import { resolve } from "path";
import { guideCatalog } from "../src/lib/guide-catalog";

const BASE_URL = "https://tool.nayratrendz.in";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const entries: SitemapEntry[] = [
  // Public pages
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/pricing", changefreq: "weekly", priority: "0.9" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/login", changefreq: "monthly", priority: "0.3" },
  // Tool pages (descriptions live in llms.txt / llms-full.txt)
  { path: "/chat", changefreq: "weekly", priority: "0.8" },
  { path: "/keywords", changefreq: "weekly", priority: "0.7" },
  { path: "/listing-scorer", changefreq: "weekly", priority: "0.7" },
  { path: "/product-seo", changefreq: "weekly", priority: "0.7" },
  { path: "/competitor", changefreq: "weekly", priority: "0.6" },
  { path: "/amazon-listing-generator", changefreq: "weekly", priority: "0.6" },
  { path: "/fake-review-detector", changefreq: "weekly", priority: "0.6" },
  { path: "/startup-guide", changefreq: "weekly", priority: "0.6" },
  { path: "/banner", changefreq: "weekly", priority: "0.6" },
  { path: "/logo-maker", changefreq: "weekly", priority: "0.6" },
  { path: "/ai-model-photoshoot", changefreq: "weekly", priority: "0.7" },
  { path: "/bg-remover", changefreq: "weekly", priority: "0.7" },
  { path: "/image-upscaler", changefreq: "weekly", priority: "0.6" },
  { path: "/image-compressor", changefreq: "monthly", priority: "0.5" },
  { path: "/images", changefreq: "monthly", priority: "0.5" },
  { path: "/image-to-url", changefreq: "monthly", priority: "0.4" },
  { path: "/label-cropper", changefreq: "monthly", priority: "0.5" },
  { path: "/barcode-generator", changefreq: "monthly", priority: "0.5" },
  { path: "/invoice", changefreq: "monthly", priority: "0.6" },
  { path: "/pricing-calculator", changefreq: "weekly", priority: "0.6" },
  { path: "/text-to-speech", changefreq: "weekly", priority: "0.5" },
  { path: "/history", changefreq: "monthly", priority: "0.3" },
  { path: "/profile", changefreq: "monthly", priority: "0.3" },
  // Public, crawlable tool previews (AI Overview can cite these without login)
  { path: "/tools/ai-chatbot", changefreq: "weekly", priority: "0.7" },
  { path: "/tools/product-keywords", changefreq: "weekly", priority: "0.8" },
  { path: "/tools/listing-scorer", changefreq: "weekly", priority: "0.8" },
  { path: "/tools/product-seo", changefreq: "weekly", priority: "0.7" },
  { path: "/tools/competitor-analysis", changefreq: "weekly", priority: "0.7" },
  { path: "/tools/amazon-listing-generator", changefreq: "weekly", priority: "0.7" },
  { path: "/tools/fake-review-detector", changefreq: "weekly", priority: "0.6" },
  { path: "/tools/startup-guide", changefreq: "weekly", priority: "0.6" },
  { path: "/tools/banner-maker", changefreq: "monthly", priority: "0.6" },
  { path: "/tools/logo-maker", changefreq: "monthly", priority: "0.6" },
  { path: "/tools/ai-model-photoshoot", changefreq: "weekly", priority: "0.7" },
  { path: "/tools/background-remover", changefreq: "weekly", priority: "0.7" },
  { path: "/tools/image-upscaler", changefreq: "weekly", priority: "0.6" },
  { path: "/tools/image-compressor", changefreq: "monthly", priority: "0.6" },
  { path: "/tools/image-extractor", changefreq: "monthly", priority: "0.6" },
  { path: "/tools/image-to-url", changefreq: "monthly", priority: "0.5" },
  { path: "/tools/label-cropper", changefreq: "monthly", priority: "0.6" },
  { path: "/tools/barcode-generator", changefreq: "monthly", priority: "0.6" },
  { path: "/tools/gst-invoice", changefreq: "weekly", priority: "0.8" },
  { path: "/tools/pricing-calculator", changefreq: "weekly", priority: "0.7" },
  { path: "/tools/text-to-speech", changefreq: "weekly", priority: "0.6" },
  { path: "/tools/content-history", changefreq: "monthly", priority: "0.4" },

  // Guides: one page per long-tail question (answer-first, static HTML)
  { path: "/guides", changefreq: "weekly", priority: "0.7" },
  ...guideCatalog.map((g) => ({
    path: `/guides/${g.slug}`,
    changefreq: "weekly" as const,
    priority: "0.8",
  })),
];

export const allSitemapPaths = entries.map((e) => e.path);

function generateSitemap(entries: SitemapEntry[]) {
  const now = new Date().toISOString();
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      `    <lastmod>${now}</lastmod>`,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
console.log(`sitemap.xml written (${entries.length} entries)`);