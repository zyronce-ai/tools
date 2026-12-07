/**
 * Parses the model's sectioned listing text into structured fields.
 *
 * The model does not always follow the format: it wraps labels in markdown
 * bold, numbers bullets, or runs several bullets onto one line. Each split
 * below is a fallback for one of those cases, so a malformed response still
 * lands as separate rows instead of one wall of text.
 */

export interface ListingSections {
  title: string;
  titleCharCount: number;
  titleKeywords: string[];
  bulletPoints: string[];
  description: string;
  backendKeywords: string;
  imageFilenames: string[];
  keywordAudit: string;
}

// Models add ** or __ even when told not to; strip them before display
const stripMd = (s: string): string =>
  s.replace(/\*\*/g, "").replace(/__/g, "").replace(/^[\s*_]+|[\s*_]+$/g, "").trim();

// Trim a leading bullet glyph, number or bracket from a single line
const stripMarker = (s: string): string => s.replace(/^[-\*\u2022\u2013\u2014\d.)\s]+/, "").trim();

// A bullet label is a short title-case phrase ending in a colon:
// "Fabric & Comfort:", "Easy Care, Everyday Value:". No digits, no long clauses.
const LABEL = String.raw`[A-Z][A-Za-z']*(?:[\s,&]+[A-Za-z']+){0,4}:\s`;
const LABEL_AT_START = new RegExp(`^${LABEL}`);
// Same label appearing after a full stop, because the model ran bullets together
const LABEL_INLINE = new RegExp(`(?<=[.!?])\\s+(?=${LABEL})`, "g");
// A dash between two labels is the model's other way of joining bullets
const DASH_BETWEEN = new RegExp(`\\s+[-\\u2013\\u2014]\\s+(?=${LABEL})`, "g");

/**
 * Splits a raw bullet block into individual bullets.
 * Handles: "- Label: text", "Label: text", "**Label:** text", "1. Label: text",
 * bullets separated inline by " - ", and bullets run into one paragraph.
 */
export function splitBullets(raw: string): string[] {
  const cleaned = raw
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(DASH_BETWEEN, "\n")
    .replace(LABEL_INLINE, "\n");

  // Group lines: a line that starts a new label opens a bullet, anything else
  // continues the previous one (the model sometimes wraps a long bullet).
  const bullets: string[] = [];
  for (const line of cleaned.split("\n")) {
    const text = line.trim();
    if (!text) continue;

    const startsNew = LABEL_AT_START.test(stripMarker(text));
    if (startsNew || bullets.length === 0) {
      bullets.push(stripMarker(text));
    } else {
      bullets[bullets.length - 1] += " " + stripMarker(text);
    }
  }

  return bullets
    .map((b) => b.replace(/\s{2,}/g, " ").trim())
    .filter((b) => b.length > 25)
    .slice(0, 5);
}

export function parseListing(fullText: string): ListingSections {
  const sections: ListingSections = {
    title: "",
    titleCharCount: 0,
    titleKeywords: [],
    bulletPoints: [],
    description: "",
    backendKeywords: "",
    imageFilenames: [],
    keywordAudit: "",
  };

  // A. Title. Allows blank lines and bold between heading and value.
  const titleMatch = fullText.match(/A\.\s*\**\s*FINAL AMAZON TITLE[\s\S]{0,40}?\n+([^\n]+?)\s*\n+Character Count:\s*(\d+)/);
  if (titleMatch) {
    sections.title = stripMd(titleMatch[1]);
    sections.titleCharCount = parseInt(titleMatch[2], 10) || 0;
  }

  // A. Keywords: one per line, with or without bullets
  const titleKeywordsMatch = fullText.match(/Title Keywords Used:?\s*\n+([\s\S]*?)(?=\n\s*\**\s*B\.)/);
  if (titleKeywordsMatch) {
    sections.titleKeywords = titleKeywordsMatch[1]
      .split("\n")
      .map((k) => stripMarker(stripMd(k)))
      .filter((k) => k && !k.startsWith("[") && !k.startsWith("(") && k.length < 90);
  }

  // B. Bullet points
  const bulletSection = fullText.match(/B\.\s*\**\s*5?\s*AMAZON BULLET POINTS\s*\n+([\s\S]*?)(?=\n\s*\**\s*C\.|$)/);
  if (bulletSection) {
    sections.bulletPoints = splitBullets(bulletSection[1]);
  }

  // C. Description, keeps <strong> and <u> markup on purpose
  const descMatch = fullText.match(/C\.\s*\**\s*AMAZON PRODUCT DESCRIPTION\s*\n+([\s\S]*?)(?=\n\s*\**\s*D\.|$)/);
  if (descMatch) sections.description = descMatch[1].trim();

  // D. Backend terms: space separated, may wrap across lines
  const backendMatch = fullText.match(/D\.\s*\**\s*BACKEND GENERIC SEARCH TERMS\s*\n+([\s\S]*?)(?=\n\s*\**\s*E\.|$)/);
  if (backendMatch) {
    sections.backendKeywords = backendMatch[1]
      .replace(/\n+/g, " ")
      .replace(/^[[\]]|[[\]]$/g, "")
      .replace(/;/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim()
      .slice(0, 500);
  }

  // E. Image file names
  const imageSection = fullText.match(/E\.\s*\**\s*7?\s*SEO IMAGE FILE NAMES\s*\n+([\s\S]*?)(?=\n\s*\**\s*F\.|$)/);
  if (imageSection) {
    sections.imageFilenames = imageSection[1]
      .split("\n")
      .map((f) => stripMarker(stripMd(f)))
      .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
      .slice(0, 7);
  }

  // F. Keyword audit table
  const auditMatch = fullText.match(/F\.\s*\**\s*COMPLETE KEYWORD COVERAGE AUDIT\s*\n+([\s\S]*)$/);
  if (auditMatch) sections.keywordAudit = stripMd(auditMatch[1]).trim();

  return sections;
}
