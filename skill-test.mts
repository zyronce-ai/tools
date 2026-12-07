import { parseListing, splitBullets } from "./supabase/functions/generate-amazon-listing/parse.ts";
import { buildListingPrompt, LIMITS, parseKeywords } from "./supabase/functions/generate-amazon-listing/prompt.ts";

const good = `A. TITLE
Nayra Men's Cotton Formal Shirt Full Sleeve Solid Slim Fit Office Wear White
Character Count: 69

B. TITLE KEYWORDS
formal shirt
cotton shirt for men
white shirt for men
full sleeve shirt
office wear

C. BULLET POINTS
BREATHABLE COTTON ALL DAY - Soft combed cotton keeps you cool through long office hours, so this formal shirt for men stays comfortable from the morning meeting to the evening commute home.
FORMAL AND OFFICE READY - A clean solid front and structured collar make this cotton shirt for men an easy pick for interviews, client calls and everyday desk work.
SLIM FIT THAT HOLDS SHAPE - Cut close through the chest and waist, this full sleeve shirt for men keeps its lines after repeated washing without sagging at the seams.
VERSATILE FOR EVERY OCCASION - Wear it to the office, a wedding reception or a weekend dinner, and the white shirt for men still looks sharp with trousers or denim.
EASY CARE EVERYDAY VALUE - Machine washable cotton resists fading and holds its colour, giving you a formal shirt for men that stays presentable season after season.

D. DESCRIPTION
Most formal shirts lose their shape after a few washes, or feel stiff by the second hour of a work day. This cotton formal shirt for men is cut to avoid both problems.

The combed cotton weave lets air through, so you stay comfortable in a crowded office or a long commute. A structured collar and clean placket keep the shirt looking pressed without ironing tricks.

It pairs with formal trousers for meetings and with denim on weekends. The slim fit runs true to size, and the fabric holds colour after repeated machine washes.

Pick your usual size, add it to your cart, and keep one formal shirt for men ready for every occasion.

E. BACKEND SEARCH TERMS
formal shirt men, cotton shirt, full sleeve shirt, office wear, slim fit shirt, white shirt, wedding shirt, regular fit, button down, collared shirt, mens clothing, breathable cotton

F. SEO IMAGE FILE NAMES
nayra-mens-cotton-formal-shirt-white.jpg
formal-shirt-front-view.jpg
formal-shirt-collar-closeup.jpg
formal-shirt-fabric-texture.jpg
formal-shirt-slim-fit-comparison.jpg
formal-shirt-office-lifestyle.jpg
formal-shirt-size-chart.jpg

G. KEYWORD COVERAGE
Keyword | In Title | In Bullets | In Description | Status
formal shirt | YES | YES | YES | Covered
cotton shirt for men | NO | YES | YES | Add to title
white shirt for men | YES | YES | NO | Add to description
full sleeve shirt | YES | YES | YES | Covered
office wear | YES | YES | YES | Covered
`;

const p = parseListing(good, { tone: "Friendly", marketplace: "in" });
let fail = 0;
const check = (label: string, cond: boolean, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}${extra ? "  " + extra : ""}`);
  if (!cond) fail++;
};

check("title", p.title.startsWith("Nayra Men's Cotton"), `(${p.title.length} chars)`);
check("title under 200", p.title.length <= LIMITS.title);
check("titleCharCount", p.titleCharCount > 50, String(p.titleCharCount));
check("titleKeywords = 5", p.titleKeywords.length === 5);
check("bullets = 5", p.bulletPoints.length === 5, `got ${p.bulletPoints.length}`);
check("bullets start CAPS", p.bulletPoints.every((b) => /^[A-Z][A-Z0-9'&\s,]{3,} - /.test(b)));
check("no nested bullet", p.bulletPoints.every((b) => (b.match(/ - /g) || []).length === 1));
check("bullet length ok", p.bulletPoints.every((b) => b.length <= LIMITS.bullet));
check("description", p.description.length > 100, `${p.description.length} chars`);
check("no HTML in description", !/<[a-z/]/i.test(p.description));
check("backend comma separated", p.backendKeywords.includes(","), p.backendKeywords.slice(0, 40));
check("image names = 7", p.imageFilenames.length === 7);
check("coverage rows = 5", p.keywordCoverage.length === 5, `got ${p.keywordCoverage.length}`);
check("coverage parsed YES", p.keywordCoverage[0].inTitle === true);
check("coverage parsed NO", p.keywordCoverage[1].inTitle === false);
check("tone carried", p.tone === "Friendly");
check("marketplace carried", p.marketplace === "in");

console.log("\n--- coverage table ---");
p.keywordCoverage.forEach((r) =>
  console.log(`  ${r.keyword.padEnd(22)} T:${r.inTitle ? "Y" : "n"} B:${r.inBullets ? "Y" : "n"} D:${r.inDescription ? "Y" : "n"}  ${r.status}`),
);


// Variants the model actually produces
console.log("\n--- bullet variants ---");
const variants: Record<string, string> = {
  "bold headers": `**BREATHABLE COTTON ALL DAY** - Soft combed cotton keeps you cool through long office hours, so this formal shirt stays comfortable all day.
**FORMAL AND OFFICE READY** - A clean solid front makes this cotton shirt an easy pick for interviews and everyday desk work.
**SLIM FIT THAT HOLDS SHAPE** - Cut close through the chest and waist, this full sleeve shirt keeps its lines after washing.
**VERSATILE FOR EVERY OCCASION** - Wear it to the office, a wedding or a weekend dinner, and it still looks sharp.
**EASY CARE EVERYDAY VALUE** - Machine washable cotton resists fading and holds its colour season after season.
`,
  "all one line": `BREATHABLE COTTON ALL DAY - Soft combed cotton keeps you cool through long office hours. FORMAL AND OFFICE READY - A clean solid front makes this cotton shirt an easy pick. SLIM FIT THAT HOLDS SHAPE - Cut close through the chest and waist for a clean line. VERSATILE FOR EVERY OCCASION - Wear it to the office, a wedding or a weekend dinner. EASY CARE EVERYDAY VALUE - Machine washable cotton resists fading and holds colour.
`,
  "numbered": `1. BREATHABLE COTTON ALL DAY - Soft combed cotton keeps you cool through long office hours, so this formal shirt stays comfortable.
2. FORMAL AND OFFICE READY - A clean solid front makes this cotton shirt an easy pick for interviews and desk work.
3. SLIM FIT THAT HOLDS SHAPE - Cut close through the chest and waist, this full sleeve shirt keeps its lines after washing.
4. VERSATILE FOR EVERY OCCASION - Wear it to the office, a wedding or a weekend dinner, and it still looks sharp.
5. EASY CARE EVERYDAY VALUE - Machine washable cotton resists fading and holds its colour season after season.
`,
  "colon headers": `BREATHABLE COTTON: Soft combed cotton keeps you cool through long office hours, so this formal shirt stays comfortable all day.
FORMAL AND OFFICE READY: A clean solid front makes this cotton shirt an easy pick for interviews and desk work.
SLIM FIT THAT HOLDS SHAPE: Cut close through the chest and waist, this full sleeve shirt keeps its lines after washing.
VERSATILE FOR EVERY OCCASION: Wear it to the office, a wedding or a weekend dinner, and it still looks sharp.
EASY CARE EVERYDAY VALUE: Machine washable cotton resists fading and holds its colour season after season.
`,
};

for (const [name, block] of Object.entries(variants)) {
  const b = splitBullets(block);
  const ok = b.length === 5 && b.every((x) => (x.match(/ - |: /g) || []).length === 1);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(18)} count=${b.length}`);
  if (!ok) { b.forEach((x, i) => console.log(`      ${i + 1}. ${x.slice(0, 70)}`)); fail++; }
}


// Prompt sanity
console.log("\n--- prompt ---");
const pr = buildListingPrompt({
  category: "Men's Clothing",
  productName: "Men's Cotton Formal Shirt",
  brand: "Nayra",
  productDescription: "cotton formal shirt",
  keyFeatures: "cotton, slim fit",
  keywords: "formal shirt, cotton shirt for men , OFFICE WEAR",
  tone: "Luxury",
  marketplace: "us",
});
const promptChecks: [string, boolean][] = [
  ["has 200 char limit", pr.includes("maximum 200 characters")],
  ["has bullet limit", pr.includes("maximum 500 characters")],
  ["has description limit", pr.includes("Maximum 2000 characters")],
  ["has tone", pr.includes("TONE: Luxury")],
  ["has language", pr.includes("Amazon English")],
  ["keywords deduped", pr.includes("office wear") && !pr.includes("OFFICE WEAR")],
  ["has coverage section", pr.includes("G. KEYWORD COVERAGE")],
];
promptChecks.forEach(([l, c]) => { console.log(`${c ? "PASS" : "FAIL"}  ${l}`); if (!c) fail++; });

console.log(`\nparseKeywords: ${JSON.stringify(parseKeywords("a, b ,, A"))}`);

console.log(fail === 0 ? "\nALL TESTS PASSED" : `\n${fail} FAILURES`);
