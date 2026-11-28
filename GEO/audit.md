# GEO baseline — NayraTools

Date: 2026-11-28
Site: https://tool.nayratrendz.in
Audience: AI search surfaces (ChatGPT, Perplexity, Claude, Gemini) and classic crawlers.

## Category scores (baseline → after this pass)

| Category | Baseline | After | Evidence |
|---|---|---|---|
| Crawler access | 2/5 | 5/5 | `public/robots.txt` — all major AI bots explicitly allowed, Bytespider blocked, Content-Signal header line present |
| llms.txt | 0/5 | 5/5 | `public/llms.txt` + `public/llms-full.txt`, linked from `index.html` with `rel="alternate"` |
| Schema / entity graph | 2/5 | 5/5 | `index.html` server-rendered `@graph` + `src/components/EntityGraphSchema.tsx` with stable `@id`s for Organization, WebSite, SoftwareApplication, Dataset |
| Content citability | 2/5 | 4/5 | Answer-first FAQ on landing page with `FAQSchema`; `llms-full.txt` fact-per-page; pricing table with exact INR values |
| Freshness signals | 2/5 | 4/5 | `scripts/generate-sitemap.ts` sets `lastmod`, `scripts/update-content.ts` pings IndexNow + Google/Bing (needs `INDEXNOW_KEY` for IndexNow) |
| Brand consistency | 3/5 | 5/5 | One name "NayraTools", one founder "Chetan Parihar", one support email, same numbers in page / schema / llms files |

## Highest-impact queries we want cited

1. "ecommerce tools for Indian sellers" — landing page + llms.txt
2. "GST invoice generator with HSN code" — `/invoice` + llms-full.txt
3. "Flipkart keyword research tool" — `/keywords` + llms-full.txt (double-colon format detail)
4. "Amazon listing scorer free" — `/listing-scorer` + llms.txt
5. "NayraTools pricing" — `/pricing` + `Offer` schema + llms.txt

## Remaining work

- Add real `datePublished` values to blog posts (currently falls back to today).
- Publish `INDEXNOW_KEY` in the hosting environment, and run `npm run geo:update` after each content change.
- Consider a `/blog/:slug` static prerender so article text is in the initial HTML, not only via React.
- Add `sameAs` links to real social profiles when available (placeholder omitted intentionally).

## Tooling

- `npm run geo:update` — regenerate sitemap + ping indexers + consistency check
- `npx tsc --noEmit -p tsconfig.app.json` — type check
- `npm run build` — production build

## Related reports

- `GEO/comparison.md` — what we claim vs alternatives
- `GEO/content-gaps.md` — missing answer-first content
- `GEO/update-log.md` — change log
