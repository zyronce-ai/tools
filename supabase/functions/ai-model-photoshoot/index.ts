import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { withGuard } from "../_shared/guard.ts";
import { corsHeaders, handleAIError } from "../_shared/ai-call.ts";
import { kieGenerateImage, uploadBase64ToAiTemp } from "../_shared/kie-image.ts";

// Every option is a whitelist key. Free text from the client never reaches the prompt.
const PRODUCT_TYPES: Record<string, string> = {
  apparel: "a clothing item (the model wears it so the full garment, fit, print and colour are clearly visible)",
  ethnic: "an Indian ethnic garment such as a saree, kurti, lehenga or sherwani (draped or worn the correct traditional way)",
  footwear: "a pair of footwear (worn on the model's feet, shown in a full-body or low-angle framing)",
  jewellery: "a piece of jewellery (worn by the model, close-up framing on the relevant body part)",
  bag: "a bag or purse (carried by the model in a natural way)",
  accessory: "a fashion accessory such as a watch, sunglasses, scarf or belt (worn naturally by the model)",
  product: "a handheld product (held or used naturally by the model)",
};

const GENDERS: Record<string, string> = {
  female: "an adult Indian woman",
  male: "an adult Indian man",
};

const AGES: Record<string, string> = {
  young: "in her/his early twenties",
  adult: "in her/his late twenties to thirties",
  mature: "in her/his forties",
};

const BUILDS: Record<string, string> = {
  slim: "slim build",
  average: "average build",
  plus: "plus-size build",
};

const POSES: Record<string, string> = {
  standing: "standing straight, relaxed catalogue pose, facing the camera",
  walking: "mid-stride walking pose, natural and confident",
  candid: "candid lifestyle pose, slightly looking away from the camera",
  closeup: "waist-up or close-up framing that focuses on the product",
};

const SETTINGS: Record<string, string> = {
  studio: "clean light-grey studio backdrop with soft even lighting",
  white: "pure white studio background, e-commerce catalogue style",
  street: "bright modern Indian city street, softly blurred background",
  home: "warm, tidy modern Indian home interior, soft daylight",
  outdoor: "sunlit garden or park, softly blurred background",
  festive: "festive Indian setting with warm lights and tasteful decor",
};

const MAX_BASE64_CHARS = 5_000_000;

function pick(map: Record<string, string>, key: unknown, fallback: string): string {
  return typeof key === "string" && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : map[fallback];
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(withGuard("ai-model-photoshoot", async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const { imageBase64, productType, gender, age, build, pose, setting } = body ?? {};

    if (typeof imageBase64 !== "string" || !imageBase64) return json({ error: "No product image provided" }, 400);
    if (!/^data:image\/(png|jpe?g|webp);base64,/.test(imageBase64)) {
      return json({ error: "Image must be a PNG, JPG or WebP" }, 400);
    }
    if (imageBase64.length > MAX_BASE64_CHARS) return json({ error: "Image is too large, use a smaller one" }, 400);

    const product = pick(PRODUCT_TYPES, productType, "apparel");
    const person = pick(GENDERS, gender, "female");
    const ageText = pick(AGES, age, "adult").replace("her/his", gender === "male" ? "his" : "her");
    const buildText = pick(BUILDS, build, "average");
    const poseText = pick(POSES, pose, "standing");
    const settingText = pick(SETTINGS, setting, "studio");

    const prompt = [
      "Create a photorealistic professional fashion photoshoot image for an online store.",
      `The input image shows ${product}.`,
      `Show ${person}, ${ageText}, ${buildText}, as the model. The model is a generic AI-generated person, not any real individual.`,
      `Pose: ${poseText}.`,
      `Setting: ${settingText}.`,
      "Strict rules:",
      "- Reproduce the product from the input image exactly: same shape, colour, fabric, pattern, print, logo, stitching and proportions. Do not redesign, recolour or add anything to the product.",
      "- Natural human anatomy, correct hands and fingers, realistic skin and hair, no distortions.",
      "- Sharp focus on the product, soft professional lighting, high-end catalogue quality, portrait orientation.",
      "- No text, watermark, logo overlay or border added to the image.",
    ].join("\n");

    const inputImageUrl = await uploadBase64ToAiTemp(imageBase64, "model-shoot-input");

    const data = await kieGenerateImage({
      prompt,
      imageUrls: [inputImageUrl],
      imageSize: "auto",
    });

    return json(data);
  } catch (e) {
    console.error("ai-model-photoshoot error:", e);
    const aiErr = handleAIError(e, corsHeaders);
    if (aiErr) return aiErr;
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
}));
