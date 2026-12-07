// Single source of truth for plans, prices and credit costs.
// Imported by edge functions (Deno) AND by the frontend (src/lib/plans.ts re-exports it).
// Keep this file free of imports so both runtimes can load it.
//
// Money is in paise (₹1 = 100 paise). The server ALWAYS computes the amount from this file;
// the browser only sends { plan, months }.

export type PlanId = "free" | "pro" | "business";
export type PaidPlanId = Exclude<PlanId, "free">;

export const CYCLE_DAYS = 30;

export const PLANS: Record<PlanId, {
  id: PlanId;
  name: string;
  monthlyPaise: number;
  credits: number; // per 30-day cycle (free: per calendar month)
  proTools: boolean; // Product SEO, Competitor Analysis, Fake Review Detector
  tagline: string;
  description: string;
}> = {
  free: {
    id: "free",
    name: "Free",
    monthlyPaise: 0,
    credits: 50,
    proTools: false,
    tagline: "Try every core tool",
    description:
      "50 credits every month for the chatbot, keywords, listing tools and 2 AI images. Browser tools like Background Remover, Image Upscaler, Compressor, GST Invoice and Barcode are unlimited.",
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyPaise: 39900,
    credits: 800,
    proTools: true,
    tagline: "For sellers listing every week",
    description:
      "800 credits every 30 days. Enough for about 30 AI model photos or banners, or hundreds of listings and chats. Unlocks Product SEO, Competitor Analysis and Fake Review Detector.",
  },
  business: {
    id: "business",
    name: "Business",
    monthlyPaise: 99900,
    credits: 2200,
    proTools: true,
    tagline: "For brands and agencies with many SKUs",
    description:
      "2,200 credits every 30 days, 2.75× Pro. Enough for about 85 AI photos, or a full catalogue of listings, keywords and SEO rewrites every month. Everything in Pro included.",
  },
};

/** Durations a user can buy and the discount on each. */
export const DURATIONS: { months: number; label: string; discountPct: number }[] = [
  { months: 1, label: "1 month", discountPct: 0 },
  { months: 3, label: "3 months", discountPct: 5 },
  { months: 12, label: "12 months", discountPct: 17 }, // ≈ 2 months free
];

/** Final amount in paise for a plan and duration. Rounded down to whole rupees. */
export function priceFor(plan: PaidPlanId, months: number): { totalPaise: number; basePaise: number; discountPaise: number } | null {
  const d = DURATIONS.find((x) => x.months === months);
  const p = PLANS[plan];
  if (!d || !p || p.monthlyPaise <= 0) return null;
  const basePaise = p.monthlyPaise * months;
  const totalPaise = Math.floor((basePaise * (100 - d.discountPct)) / 100 / 100) * 100;
  return { totalPaise, basePaise, discountPaise: basePaise - totalPaise };
}

export type Action =
  | "chat"
  | "product-keywords"
  | "generate-amazon-listing"
  | "listing-scorer"
  | "startup-guide"
  | "generate-content"
  | "product-seo"
  | "competitor-analysis"
  | "fake-review-detector"
  | "extract-images"
  | "ai-model-photoshoot"
  | "banner-maker"
  | "logo-maker"
  | "bg-remover"
  | "elevenlabs-tts"
  | "label-cropper";

/**
 * Credits per use. 1 credit ≈ ₹0.20 of API cost, so plans stay profitable even if fully used.
 * AI image (KIE Nano Banana 2): ~$0.04–0.06 ≈ ₹4–5.5 → 25 credits.
 * TTS (ElevenLabs multilingual v2): ~$0.08–0.10 per 1,000 chars ≈ ₹9 → 5 credits per 100 chars.
 */
export const ACTIONS: Record<Action, { label: string; credits: number; proOnly?: boolean }> = {
  "chat": { label: "AI Chatbot message", credits: 1 },
  "product-keywords": { label: "Product Keywords", credits: 2 },
  "generate-amazon-listing": { label: "Amazon Listing Generator", credits: 3 },
  "listing-scorer": { label: "Listing Scorer", credits: 3 },
  "startup-guide": { label: "Startup Guide", credits: 2 },
  "generate-content": { label: "Content generator", credits: 2 },
  "product-seo": { label: "Product SEO", credits: 2, proOnly: true },
  "competitor-analysis": { label: "Competitor Analysis", credits: 3, proOnly: true },
  "fake-review-detector": { label: "Fake Review Detector", credits: 2, proOnly: true },
  "extract-images": { label: "Image Extractor", credits: 2 },
  "ai-model-photoshoot": { label: "AI Model Photoshoot", credits: 25 },
  "banner-maker": { label: "Banner Maker", credits: 25 },
  "logo-maker": { label: "Logo Maker", credits: 25 },
  "bg-remover": { label: "AI background (legacy)", credits: 25 },
  "elevenlabs-tts": { label: "Text to Speech (per 100 characters)", credits: 5 },
  "label-cropper": { label: "Label Cropper", credits: 0 },
};

export const TTS_MAX_CHARS = 2500;
export function ttsCredits(chars: number): number {
  return Math.max(1, Math.ceil(chars / 100)) * ACTIONS["elevenlabs-tts"].credits;
}

/** Tools that cost no credits on any plan (they run in the browser or cost us almost nothing). */
export const NO_CREDIT_TOOLS = [
  "Background Remover",
  "Image Upscaler",
  "Image Compressor",
  "GST Invoice",
  "Pricing Calculator",
  "Barcode / QR Generator",
  "Image to URL",
  "Label Cropper",
];
