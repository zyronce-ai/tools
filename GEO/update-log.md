# GEO update log

## 2026-11-28 — initial GEO pass

- `public/robots.txt`: explicit `Allow` for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended, Amazonbot; Bytespider blocked; `Content-Signal` line added; sitemap declared.
- `public/llms.txt` and `public/llms-full.txt`: created with stable URLs and one factual line per page; linked from `index.html` via `rel="alternate"`.
- `index.html`: server-rendered `@graph` with Organization + SoftwareApplication and real prices; canonical + OG tags intact.
- `src/components/EntityGraphSchema.tsx`: new client-side `@graph` linking Organization, WebSite, SoftwareApplication (22 parts) and the llms.txt Dataset with stable `@id`s.
- `src/components/JsonLd.tsx`: legacy Organization/WebSite functions reduced to `@id` references; ArticleSchema publisher/author now reference the canonical `@id` instead of duplicating facts.
- `scripts/generate-sitemap.ts`: route list synced with `App.tsx`; ghost `/trending-products` removed; priorities corrected; `public/sitemap.xml` regenerated.
- `scripts/update-content.ts` + `npm run geo:update`: lastmod refresh, llms coverage check, IndexNow and Google/Bing sitemap pings (IndexNow requires `INDEXNOW_KEY` env var).
- `src/components/PricingSection.tsx`: answer-first price sentence added above the cards.
- `src/pages/LandingPage.tsx`: explicit supported-marketplace sentence added above the tool grid.
- `GEO/audit.md`, `GEO/comparison.md`, `GEO/content-gaps.md`: baseline, comparison and gap artifacts added.

## 2026-11-28 — public tool previews for AI citations

- Google AI Overview was citing UIComet Launches for "nayratools" because the real tool pages sit behind login. Added 21 public `/tools/<slug>` pages with answer-first copy, FAQ and per-tool `SoftwareApplication` schema (`src/lib/tool-catalog.ts`, `src/pages/ToolPreviewPage.tsx`).
- `src/App.tsx`: public `/tools/:slug` route added outside `ProtectedRoute`.
- Landing page tool grid now links to previews so crawlers can discover them; previews link back to the gated tools.
- `scripts/generate-sitemap.ts`: 21 preview URLs added (51 total); `public/llms.txt` and `llms-full.txt` list them as the canonical public tool descriptions.
- Also fixed: stale "Trending products" claim removed from pricing (replaced with Amazon Listing Generator), `index.html` title/meta rewritten as answer-first copy.

## How to use

After any content edit:

1. Update the affected page copy **and** the matching line in `public/llms.txt` / `public/llms-full.txt`.
2. If a new entity or number is introduced, update `EntityGraphSchema.tsx` and the `index.html` graph together.
3. Run `npm run geo:update`. Set `INDEXNOW_KEY` in the environment to enable IndexNow.
4. Run `npx tsc --noEmit -p tsconfig.app.json` and `npm run build`.
