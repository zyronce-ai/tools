/**
 * Parses the model's sectioned listing into structured fields, following the
 * amazon-listing-optimization skill format.
 *
 * The model does not always obey the format: it bolds labels, numbers bullets,
 * runs several bullets onto one line, or sneaks a colon into a CAPS header.
 * Each split below is one fallback for those cases so a sloppy response still
 * lands as separate rows.
 */

import { LIMITS } from "./prompt.ts";

export interface CoverageRow {
  keyword: string;
  inTitle: boolean;
  inBullets: boolean;
  inDescription: boolean;
  status: string;
}

export interface ListingSections {
  title: string;
  titleCharCount: number;
  titleKeywords: string[];
  bulletPoints: string[];
  description: string;
  backendKeywords: string;
  imageFilenames: string[];
  keywordCoverage: CoverageRow[];
  keywordAudit: string;
  tone: string;
  marketplace: string;
}

// Models add ** or __ even when told not to; strip them before display
const stripMd = (s: string): string =>
  s.replace(/\*\*/g, "").replace(/__/g, "").replace(/^[\s*_]+|[\s*_]+$/g, "").trim();

// Trim a leading bullet glyph, number or bracket from a single line
const stripMarker = (s: string): string => s.replace(/^[-\*\u2022\u2013\u2014\d.)\s]+/, "").trim();

// A bullet starts with a CAPS benefit header: "FABRIC & COMFORT - text"
const CAPS_HEADER = /^[A-Z][A-Z0-9'&\s,]{1,39}(?:\s*[-\u2013\u2014:]\s*)/;

/**
 * Splits a bullet block into bullets.
 * Handles CAPS headers with a dash, with a colon, numbered, and bullets the
 * model ran together on one line.
 */
export function splitBullets(raw: string): string[] {
  let cleaned = raw.replace(/\*\*/g, "").replace(/__/g, "");

  // A CAPS header after a full stop means the model joined two bullets
  cleaned = cleaned.replace(
    /(?<=[.!?])\s+(?=[A-Z][A-Z0-9'&\s,]{3,39}\s+[-\u2013\u2014]\s)/g,
    "\n",
  );
  // Same when joined with " - " and the next header is CAPS
  cleaned = cleaned.replace(/\s+[-\u2013\u2014]\s+(?=[A-Z][A-Z0-9'&\s,]{3,39}\s+[-\u2013\u2014]\s)/g, "\n");

  const bullets: string[] = [];
  for (const line of cleaned.split("\n")) {
    const text = stripMarker(line.trim());
    if (!text) continue;

    const startsNew = CAPS_HEADER.test(text);
    if (startsNew || bullets.length === 0) bullets.push(text);
    else bullets[bullets.length - 1] += " " + text;
  }

  return bullets
    .map((b) => b.replace(/\s{2,}/g, " ").trim())
    .filter((b) => b.length > 25)
    .slice(0, LIMITS.bullets);
}

/** Splits "KEYWORD | YES | NO | NO | Status" rows into coverage objects */
function parseCoverage(raw: string): CoverageRow[] {
  const rows: CoverageRow[] = [];
  const yes = (v: string) => /^(yes|y|true|\u2705|covered)/i.test(v.trim());

  for (const line of raw.split("\n")) {
    if (!line.includes("|")) continue;
    const cells = line.split("|").map((c) => stripMd(c).trim());
    if (cells.length < 4) continue;
    // Skip the header row and the markdown separator row
    if (/^keyword$/i.test(cells[0]) || /^[-:\s]+$/.test(cells[0])) continue;
    if (!cells[0]) continue;

    rows.push({
      keyword: cells[0],
      inTitle: yes(cells[1] ?? ""),
      inBullets: yes(cells[2] ?? ""),
      inDescription: yes(cells[3] ?? ""),
      status: (cells[4] ?? "").trim() || (yes(cells[1]) && yes(cells[2]) && yes(cells[3]) ? "Covered" : "Gap"),
    });
  }
  return rows;
}

export function parseListing(fullText: string, meta: { tone?: string; marketplace?: string } = {}): ListingSections {
  const sections: ListingSections = {
    title: "",
    titleCharCount: 0,
    titleKeywords: [],
    bulletPoints: [],
    description: "",
    backendKeywords: "",
    imageFilenames: [],
    keywordCoverage: [],
    keywordAudit: "",
    tone: meta.tone ?? "Professional",
    marketplace: meta.marketplace ?? "in",
  };

  // A. Title. Heading text varies, so match the letter, then the value line.
  const titleMatch = fullText.match(
    /A\.\s*\**\s*(?:FINAL\s+)?(?:AMAZON\s+)?TITLE[\s\S]{0,60}?\n+([^\n]+?)\s*\n+Character Count:\s*(\d+)/,
  );
  if (titleMatch) {
    sections.title = stripMd(titleMatch[1]);
    sections.titleCharCount = parseInt(titleMatch[2], 10) || sections.title.length;
  } else {
    // Model skipped the count line: take the first real line after the heading
    const fallback = fullText.match(/A\.\s*\**\s*(?:FINAL\s+)?(?:AMAZON\s+)?TITLE\s*\n+([^\n]{20,})/);
    if (fallback) {
      sections.title = stripMd(fallback[1]);
      sections.titleCharCount = sections.title.length;
    }
  }

  // B. Title keywords, one per line
  const titleKeywordsMatch = fullText.match(
    /B\.\s*\**\s*TITLE\s*KEYWORDS[\s\S]*?\n+([\s\S]*?)(?=\n\s*\**\s*C\.)/,
  );
  if (titleKeywordsMatch) {
    sections.titleKeywords = titleKeywordsMatch[1]
      .split("\n")
      .map((k) => stripMarker(stripMd(k)))
      .filter((k) => k && !/^[\[(]/.test(k) && k.length < 90)
      .slice(0, 7);
  }

  // C. Bullet points
  const bulletSection = fullText.match(
    /C\.\s*\**\s*(?:\d+\s*)?(?:AMAZON\s*)?BULLET\s*POINTS[\s\S]*?\n+([\s\S]*?)(?=\n\s*\**\s*D\.|$)/,
  );
  if (bulletSection) sections.bulletPoints = splitBullets(bulletSection[1]);

  // D. Description, plain text now (no HTML)
  const descMatch = fullText.match(
    /D\.\s*\**\s*(?:AMAZON\s+)?(?:PRODUCT\s+)?DESCRIPTION[\s\S]*?\n+([\s\S]*?)(?=\n\s*\**\s*E\.|$)/,
  );
  if (descMatch) sections.description = descMatch[1].trim().slice(0, LIMITS.description);

  // E. Backend terms: comma separated
  const backendMatch = fullText.match(
    /E\.\s*\**\s*BACKEND\s*(?:GENERIC\s*)?(?:SEARCH\s*)?(?:TERMS|KEYWORDS)[\s\S]*?\n+([\s\S]*?)(?=\n\s*\**\s*F\.|$)/,
  );
  if (backendMatch) {
    const cleaned = backendMatch[1]
      .replace(/\n+/g, " ")
      .replace(/^[[\]]|[[\]]$/g, "")
      .replace(/\s*;\s*/g, ", ")
      .replace(/\s{2,}/g, " ")
      .replace(/,\s*,/g, ",")
      .trim();
    sections.backendKeywords = cleaned.slice(0, LIMITS.backend);
  }

  // F. Image file names
  const imageSection = fullText.match(
    /F\.\s*\**\s*(?:\d+\s*)?SEO\s*IMAGE\s*(?:FILE\s*)?NAMES[\s\S]*?\n+([\s\S]*?)(?=\n\s*\**\s*G\.|$)/,
  );
  if (imageSection) {
    sections.imageFilenames = imageSection[1]
      .split("\n")
      .map((f) => stripMarker(stripMd(f)))
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
      .slice(0, LIMITS.imageNames);
  }

  // G. Keyword coverage table
  const coverageMatch = fullText.match(/G\.\s*\**\s*KEYWORD\s*COVERAGE[\s\S]*?\n+([\s\S]*)$/);
  if (coverageMatch) {
    sections.keywordCoverage = parseCoverage(coverageMatch[1]);
    sections.keywordAudit = stripMd(coverageMatch[1]).trim();
  }

  return sections;
}
