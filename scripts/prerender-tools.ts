import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { toolCatalog } from "../src/lib/tool-catalog";
import { guideCatalog } from "../src/lib/guide-catalog";
import { getToolBySlug } from "../src/lib/tool-catalog";

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, "..", "dist");
const templatePath = resolve(distDir, "index.html");
if (!existsSync(templatePath)) throw new Error("dist/index.html not found. Run vite build first.");

const template = readFileSync(templatePath, "utf8");
const site = "https://tool.nayratrendz.in";
const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
type Tool = (typeof toolCatalog)[number];
const relatedFor = (t: Tool) => toolCatalog.filter((x) => x.category === t.category && x.slug !== t.slug).slice(0, 3);

const jsonLd = (tool: Tool) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site}/#organization`,
        name: "NayraTools",
        url: site,
        logo: `${site}/og-image.svg`,
        founder: {
          "@type": "Person",
          "@id": `${site}/#founder`,
          name: "Chetan Parihar",
          alternateName: "zyronce",
          sameAs: [
            "https://www.f6s.com/companies/zyronce",
            "https://github.com/zyronce-ai",
            "https://www.producthunt.com/products/nayratools",
          ],
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "support@nayratools.com",
          url: `${site}/contact`,
          availableLanguage: ["en", "hi"],
        },
        sameAs: [
          "https://github.com/zyronce-ai/tools",
          "https://www.producthunt.com/products/nayratools",
          "https://launches.uicomet.com/nayratools-47Ej8mR",
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${site}/tools/${tool.slug}#app`,
        name: tool.name,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: `${site}/tools/${tool.slug}`,
        description: tool.answer,
        publisher: { "@id": `${site}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${site}/tools/${tool.slug}#faq`,
        mainEntity: tool.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  });

const headerHtml = '<header class="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md"><div class="mx-auto flex h-16 max-w-[1240px] items-center gap-8 px-6"><a href="/"><span class="flex h-7 w-7 items-center justify-center rounded-md bg-primary font-mono text-xs font-medium text-primary-foreground">N</span></a><nav class="hidden items-center gap-1 md:flex"><a href="/#tools" class="rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground">Tools</a><a href="/pricing" class="rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground">Pricing</a><a href="/blog" class="rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground">Blog</a></nav><a href="/login" class="ml-auto flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Start free</a></div></header>';

const staticBody = (tool: Tool) => {
  const related = relatedFor(tool);
  const guides = guideCatalog.filter((g) => g.toolSlug === tool.slug).slice(0, 4);
  const facts: [string, string][] = [
    ["What you get", tool.output],
    ["Who it is for", tool.audience],
    ["Marketplaces", tool.marketplace],
  ];

  const factsHtml = facts
    .map(([term, desc]) => `<div class="py-4"><dt class="text-xs text-muted-foreground">${esc(term)}</dt><dd class="mt-1 text-[13px] leading-relaxed text-foreground/85">${esc(desc)}</dd></div>`)
    .join("");

  const faqHtml = tool.faqs
    .map((f) => `<div class="border-b border-border py-4"><h3 class="text-sm font-medium text-foreground">${esc(f.q)}</h3><p class="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">${esc(f.a)}</p></div>`)
    .join("");

  const relatedHtml = related.length
    ? `<section class="border-b border-border"><div class="mx-auto max-w-[1240px] px-6 py-14"><h2 class="border-b border-border pb-3 text-xs font-medium text-muted-foreground">Related tools</h2><div class="mt-2 grid gap-x-10 sm:grid-cols-3">${related.map((r) => `<a href="/tools/${r.slug}" class="group flex items-start justify-between gap-3 border-b border-border/70 py-4"><span class="text-[13px] font-medium text-foreground group-hover:text-primary">${esc(r.name)}</span><span aria-hidden="true">→</span></a>`).join("")}</div></div></section>`
    : "";

  const guideHtml = guides.length
    ? `<section class="border-b border-border"><div class="mx-auto max-w-[1240px] px-6 py-14"><h2 class="border-b border-border pb-3 text-xs font-medium text-muted-foreground">Guides using this tool</h2><div class="mt-2 grid gap-x-10 sm:grid-cols-2">${guides.map((g) => `<a href="/guides/${g.slug}" class="group flex items-start justify-between gap-4 border-b border-border/70 py-4"><span class="text-[13px] font-medium text-foreground group-hover:text-primary">${esc(g.title)}</span><span aria-hidden="true">→</span></a>`).join("")}</div></div></section>`
    : "";

  const hero =
    `<div class="min-h-screen bg-background">${headerHtml}<main>` +
    `<section class="border-b border-border"><div class="mx-auto grid max-w-[1240px] gap-10 px-6 py-14 md:grid-cols-[1.3fr_0.7fr] md:gap-16 md:py-20">` +
    `<div><p class="font-mono text-xs text-muted-foreground">${esc(tool.category)} · NayraTools</p>` +
    `<h1 class="mt-4 text-[32px] font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-[42px]">${esc(tool.name)}</h1>` +
    `<p class="mt-5 max-w-2xl text-[18px] leading-relaxed text-foreground/90">${esc(tool.answer)}</p>` +
    `<p class="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">${esc(tool.detail)}</p>` +
    `<div class="mt-8 flex flex-wrap items-center gap-3"><a href="${tool.appPath}" class="flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground">Open the tool →</a>` +
    `<a href="/login" class="flex h-11 items-center rounded-lg px-3 text-sm text-muted-foreground">Sign in free</a></div></div>` +
    `<div class="rounded-xl border border-border bg-card"><div class="border-b border-border px-5 py-3.5 text-xs font-medium text-muted-foreground">At a glance</div>` +
    `<dl class="divide-y divide-border/70 px-5">${factsHtml}</dl>` +
    `<div class="border-t border-border bg-secondary/40 px-5 py-3 font-mono text-[11px] text-muted-foreground">Free plan available · No card</div></div></div></section>`;

  const faqs =
    `<section class="border-b border-border"><div class="mx-auto grid max-w-[1240px] gap-10 px-6 py-14 md:grid-cols-[0.8fr_1.6fr] md:gap-16">` +
    `<div><h2 class="text-[26px] font-medium leading-tight tracking-[-0.01em] text-foreground">Common questions</h2>` +
    `<p class="mt-3 text-[13px] leading-relaxed text-muted-foreground">Short answers, same facts as the tool itself</p></div>` +
    `<div class="border-t border-border">${faqHtml}</div></div></section>`;

  const close =
    `<section class="border-t border-border bg-foreground"><div class="mx-auto flex max-w-[1240px] flex-col gap-5 px-6 py-12 md:flex-row md:items-center md:justify-between">` +
    `<div><h2 class="max-w-lg text-[24px] font-medium leading-tight tracking-[-0.01em] text-background">Use ${esc(tool.name)} on your own listing</h2>` +
    `<p class="mt-2 text-sm text-background/60">Free plan, no card needed</p></div>` +
    `<a href="/login" class="flex-shrink-0"><span class="flex h-11 items-center rounded-md bg-background px-5 text-sm font-medium text-foreground">Start free →</span></a>` +
    `</div></section></main><footer class="border-t border-border bg-card"><div class="mx-auto max-w-[1240px] px-6 py-12"><p class="text-xs text-muted-foreground">© ${new Date().getFullYear()} NayraTools</p></div></footer></div>`;

  return hero + faqs + relatedHtml + guideHtml + close;
};

let count = 0;
for (const tool of toolCatalog) {
  const canonical = `${site}/tools/${tool.slug}`;
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(`${tool.name} — Free Ecommerce Tool`)}</title>`);
  html = html.replace(/<meta name="description" content="[\s\S]*?" \/>/, `<meta name="description" content="${esc(tool.answer)}" />`);
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonical}" />`);
  html = html.replace(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="article" />`);

  // Replace the site-wide graph from the SPA shell so the page has exactly one
  // Organization, one SoftwareApplication and one FAQPage block.
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${jsonLd(tool)}</script>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${staticBody(tool)}</div>`);

  const outDir = resolve(distDir, "tools", tool.slug);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, "index.html"), html, "utf8");
  count++;
}

console.log(`Prerendered ${count} tool pages into dist/tools/<slug>/index.html`);

const guideJsonLd = (guide: (typeof guideCatalog)[number]) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site}/#organization`,
        name: "NayraTools",
        url: site,
        logo: `${site}/og-image.svg`,
      },
      {
        "@type": "HowTo",
        "@id": `${site}/guides/${guide.slug}#howto`,
        name: guide.title,
        description: guide.answer,
        step: guide.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s })),
      },
      {
        "@type": "FAQPage",
        "@id": `${site}/guides/${guide.slug}#faq`,
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  });

const guideBody = (guide: (typeof guideCatalog)[number]) => {
  const tool = getToolBySlug(guide.toolSlug);
  const relatedGuides = guideCatalog.filter((g) => g.toolSlug === guide.toolSlug).slice(0, 4);
  const steps = guide.steps
    .map((s, i) => `<li class="flex gap-4 border-b border-border py-4"><span class="mt-0.5 font-mono text-[11px] text-muted-foreground">${String(i + 1).padStart(2, "0")}</span><p class="text-[14px] leading-relaxed text-foreground/85">${esc(s)}</p></li>`)
    .join("");
  const faqs = guide.faqs
    .map((f) => `<div class="border-b border-border py-4"><dt class="text-[14px] font-medium text-foreground">${esc(f.q)}</dt><dd class="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">${esc(f.a)}</dd></div>`)
    .join("");
  const moreSource = relatedGuides.length ? relatedGuides : guideCatalog.filter((g) => g.slug !== guide.slug);
  const more = moreSource
    .filter((g) => g.slug !== guide.slug)
    .slice(0, 4)
    .map((g) => `<a href="/guides/${g.slug}" class="group block border-b border-border/70 py-3.5"><p class="text-[13px] font-medium text-foreground group-hover:text-primary">${esc(g.title)}</p><p class="mt-1 text-[12px] text-muted-foreground">${esc(g.answer)}</p></a>`)
    .join("");

  return (
    `<div class="min-h-screen bg-background">${headerHtml}<main>` +
    `<section class="border-b border-border"><div class="mx-auto max-w-[820px] px-6 py-14"><p class="font-mono text-[11px] text-muted-foreground">Guide · NayraTools</p>` +
    `<h1 class="mt-3 text-[30px] font-medium leading-[1.12] tracking-[-0.02em] text-foreground md:text-[38px]">${esc(guide.title)}</h1>` +
    `<p class="mt-5 text-[17px] leading-relaxed text-foreground/90">${esc(guide.answer)}</p>` +
    `<p class="mt-3 text-[14px] leading-relaxed text-muted-foreground">${esc(guide.detail)}</p>` +
    (tool ? `<div class="mt-7"><a href="${tool.appPath}" class="flex h-11 w-fit items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground">Open ${esc(tool.name)} →</a></div>` : "") +
    `</div></section>` +
    `<section><div class="mx-auto max-w-[820px] px-6 py-12"><h2 class="text-[20px] font-medium text-foreground">Steps</h2><ol class="mt-5 border-t border-border">${steps}</ol>` +
    `<h2 class="mt-12 text-[20px] font-medium text-foreground">Common questions</h2><dl class="mt-5 border-t border-border">${faqs}</dl>` +
    `<h2 class="mt-12 text-xs font-medium text-muted-foreground">More guides</h2><div class="mt-2 grid gap-x-8 sm:grid-cols-2">${more}</div></div></section>` +
    `</main><footer class="border-t border-border bg-card"><div class="mx-auto max-w-[1240px] px-6 py-12"><p class="text-xs text-muted-foreground">© ${new Date().getFullYear()} NayraTools</p></div></footer></div>`
  );
};

let guideCount = 0;
for (const guide of guideCatalog) {
  const canonical = `${site}/guides/${guide.slug}`;
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(guide.title)}</title>`);
  html = html.replace(/<meta name="description" content="[\s\S]*?" \/>/, `<meta name="description" content="${esc(guide.answer)}" />`);
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonical}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonical}" />`);
  html = html.replace(/<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="article" />`);
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${guideJsonLd(guide)}</script>`,
  );
  html = html.replace('<div id="root"></div>', `<div id="root">${guideBody(guide)}</div>`);

  const outDir = resolve(distDir, "guides", guide.slug);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, "index.html"), html, "utf8");
  guideCount++;
}

console.log(`Prerendered ${guideCount} guide pages into dist/guides/<slug>/index.html`);



