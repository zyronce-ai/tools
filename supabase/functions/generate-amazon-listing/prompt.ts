/**
 * Prompt and limits for Amazon listings, following the
 * amazon-listing-optimization skill (Mode A — Create).
 *
 * Source of truth for every limit lives here so the prompt, the parser and the
 * UI all read the same numbers. The skill's rules:
 *   Title         max 200 chars, brand first, primary keyword front-loaded
 *   Bullets       5 bullets, max 500 chars each, CAPS benefit header + em dash
 *   Description   max 2000 chars, problem -> features -> call to action
 *   Backend       comma separated, no repeats of title/bullet words
 *   Images        7 SEO file names
 *   Coverage      a table per keyword: in title / bullets / description
 */

export const LIMITS = {
  title: 200,
  bullet: 500,
  bullets: 5,
  description: 2000,
  backend: 500,
  imageNames: 7,
} as const;

export const TONES = ["Professional", "Friendly", "Urgent", "Luxury"] as const;
export type Tone = (typeof TONES)[number];

export const MARKETPLACES = [
  { code: "in", label: "Amazon India", language: "English" },
  { code: "us", label: "Amazon US", language: "English" },
  { code: "uk", label: "Amazon UK", language: "English" },
  { code: "ca", label: "Amazon Canada", language: "English" },
  { code: "au", label: "Amazon Australia", language: "English" },
  { code: "de", label: "Amazon Germany", language: "German" },
  { code: "fr", label: "Amazon France", language: "French" },
  { code: "it", label: "Amazon Italy", language: "Italian" },
  { code: "es", label: "Amazon Spain", language: "Spanish" },
  { code: "mx", label: "Amazon Mexico", language: "Spanish" },
  { code: "jp", label: "Amazon Japan", language: "Japanese" },
  { code: "br", label: "Amazon Brazil", language: "Portuguese" },
] as const;

export type MarketplaceCode = (typeof MARKETPLACES)[number]["code"];

export function marketplaceLanguage(code: string): string {
  return MARKETPLACES.find((m) => m.code === code)?.language ?? "English";
}

export function marketplaceLabel(code: string): string {
  return MARKETPLACES.find((m) => m.code === code)?.label ?? "Amazon India";
}

const TONE_GUIDE: Record<string, string> = {
  Professional: "Authoritative and spec focused. Lead with material, measurements and build quality.",
  Friendly: "Conversational and benefit focused. Talk to the buyer directly, in plain words.",
  Urgent: "Problem solving and action oriented. Name the pain the buyer has and how fast this fixes it.",
  Luxury: "Premium and sensory. Describe texture, finish and craft. Restrained, never salesy.",
};

/** Splits the seller's pasted keywords into a clean list */
export function parseKeywords(raw: string[] | string | undefined): string[] {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : String(raw).split(/[,\n]/);
  const seen = new Set<string>();
  for (const item of list) {
    const kw = String(item).trim().toLowerCase().replace(/\s{2,}/g, " ");
    if (kw && kw.length < 80) seen.add(kw);
  }
  return [...seen];
}


export interface ListingPromptInput {
  category: string;
  productName: string;
  brand?: string;
  productDescription: string;
  keyFeatures: string;
  keywords?: string[];
  tone?: string;
  marketplace?: string;
  imageAnalysis?: string;
}

export function buildListingPrompt(input: ListingPromptInput): string {
  const language = marketplaceLanguage(input.marketplace ?? "in");
  const tone = TONES.includes((input.tone ?? "") as Tone) ? (input.tone as string) : "Professional";
  const keywords = parseKeywords(input.keywords);

  const keywordBlock = keywords.length
    ? `TARGET KEYWORDS (the seller supplied these, every one must appear somewhere):\n${keywords
        .map((k, i) => `${i + 1}. ${k}`)
        .join("\n")}`
    : "TARGET KEYWORDS: none supplied. Derive 10-15 from the product details and the image analysis.";

  return `You are an Amazon ${language} listing writer. Write in ${language} only.

PRODUCT INFORMATION
Name: ${input.productName}
Brand: ${input.brand || "(no brand given, omit the brand slot)"}
Category: ${input.category}
Description: ${input.productDescription}
Key features: ${input.keyFeatures || "(not given)"}
${input.imageAnalysis ? `\nIMAGE ANALYSIS (use the colours, materials and details it mentions):\n${input.imageAnalysis}\n` : ""}
${keywordBlock}

TONE: ${tone}. ${TONE_GUIDE[tone]}

Write the listing in exactly this format. Follow every limit. Do not add commentary.

A. TITLE
One line, maximum ${LIMITS.title} characters.
Order: brand (if given) + primary keyword as early as possible + key attribute + key attribute + secondary keyword + differentiator.
No ALL CAPS except the brand. No "best", "#1", "top rated". No emoji.
Next line, exactly: Character Count: <real number of characters in the title>

B. TITLE KEYWORDS
List 5 to 7 keywords that appear in the title, one per line, no bullets, no dashes, no numbering, no bold.

C. BULLET POINTS
Exactly ${LIMITS.bullets} bullets. Each bullet on its OWN line.
Format each as: BENEFIT HEADER IN CAPS - explanation text
The separator between header and text is a dash and a space.
Header is 2 to 4 words, all caps, no colon.
Body is 150 to 250 characters, maximum ${LIMITS.bullet} characters, and must contain at least one target keyword naturally.
Never put two bullets on the same line. No markdown bold. No numbering.

D. DESCRIPTION
Maximum ${LIMITS.description} characters.
Opening: the problem or need this product solves, in 2 to 3 sentences.
Middle: features turned into benefits, do not repeat the bullets word for word, embed the keywords that are not already in the title.
Close: a call to action and what is in the box.
Use short paragraphs separated by a blank line. Plain text only, no HTML tags.

E. BACKEND SEARCH TERMS
One line, comma separated keywords the seller will paste into Seller Central.
Include spellings, synonyms and regional words. Do not repeat words already used in the title or bullets. Maximum ${LIMITS.backend} characters.

F. SEO IMAGE FILE NAMES
${LIMITS.imageNames} lines, each a lowercase file name ending in .jpg, using hyphens, describing the shot.

G. KEYWORD COVERAGE
A table with a header row and one row per target keyword.
Columns separated by a pipe character:
Keyword | In Title | In Bullets | In Description | Status
Use YES or NO in the three middle columns. Status is Covered, or the action needed.

Write the listing now.`;
}

