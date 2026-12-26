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

// Allowed camera views. "front" uses the product photo; the rest reuse the generated front photo.
const VIEWS = ["front", "side", "back", "neck"];

function buildFrontPrompt(product: string, person: string, ageText: string, buildText: string, poseText: string, settingText: string): string {
  return [
    "Create a photorealistic, professional e-commerce fashion photoshoot image for an online store catalogue.",
    `The input image shows ${product}.`,
    `Show ${person}, ${ageText}, ${buildText}, as the model. The model is a generic AI-generated person, not any real individual.`,
    `Pose: ${poseText}.`,
    `Setting: ${settingText}.`,
    "Photography: shot like a high-end catalogue photo on a full-frame DSLR with an 85mm lens, soft diffused studio lighting, true-to-life colours, gentle natural shadows, crisp fine detail and a shallow depth of field.",
    "Composition: vertical portrait 3:4 framing, the model centred with comfortable head and foot room, and the full product clearly visible and in sharp focus.",
    "Strict rules:",
    "- Reproduce the product from the input image exactly: same shape, colour, fabric, pattern, print, logo, text, stitching and proportions. Do not redesign, recolour, restyle or add anything to the product.",
    "- Realistic human anatomy: correctly shaped hands with five fingers, natural posture, lifelike skin texture and hair, no distortions or extra limbs.",
    "- Clean, professional retouching with natural skin; do not over-smooth or make it look plastic.",
    "- No added text, watermark, logo overlay, frame or border anywhere in the image.",
  ].join("\n");
}

// Side / back / neck views regenerate the SAME model and outfit from the front photo the AI already produced.
function buildAnglePrompt(view: string, product: string, backPlain: boolean): string {
  const lines = [
    "The input image is a reference photo of a fashion model wearing a product.",
    `The product is ${product}.`,
    "Create a new photorealistic e-commerce catalogue photo of the EXACT SAME model and the EXACT SAME product as in the reference image:",
    "- Same person (identical face, hairstyle, skin tone, body and build), same outfit, same colours, same fabric, and the same setting and lighting as the reference.",
    "- Keep the product's shape, colour, pattern, print, stitching and proportions identical to the reference.",
    "- Realistic human anatomy, natural posture, lifelike skin and hair, no distortions or extra limbs.",
    "- Vertical portrait 3:4 framing, soft professional lighting, high-end catalogue quality.",
    "- No added text, watermark, logo overlay, frame or border anywhere in the image.",
  ];
  if (view === "side") {
    lines.push("Camera angle: photograph the same model from the side (three-quarter to full side profile) so the side of the outfit and its fit are clearly visible.");
  } else if (view === "back") {
    lines.push("Camera angle: photograph the same model from directly behind (rear / back view), the model facing away from the camera, so the entire back of the outfit is clearly visible.");
    lines.push(
      backPlain
        ? "The BACK of the garment is plain: a clean solid surface in the same base fabric and colour as the front, with NO print, pattern or embroidery on the back."
        : "The BACK of the garment continues the SAME design, pattern, print and embroidery as the front, flowing naturally onto the back — EXCEPT any special neckline or collar embroidery, which belongs only to the front neckline and must NOT be repeated on the back.",
    );
  } else {
    lines.push("Camera angle: a tight close-up on the neckline and collar area of the garment on the same model, framed roughly from the shoulders up, showing the neck design and any special embroidery in sharp, fine detail.");
  }
  return lines.join("\n");
}

serve(withGuard("ai-model-photoshoot", async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const { imageBase64, productType, gender, age, build, pose, setting, view, backPlain } = body ?? {};

    if (typeof imageBase64 !== "string" || !imageBase64) return json({ error: "No product image provided" }, 400);
    if (!/^data:image\/(png|jpe?g|webp);base64,/.test(imageBase64)) {
      return json({ error: "Image must be a PNG, JPG or WebP" }, 400);
    }
    if (imageBase64.length > MAX_BASE64_CHARS) return json({ error: "Image is too large, use a smaller one" }, 400);

    const viewKey = typeof view === "string" && VIEWS.includes(view) ? view : "front";
    const product = pick(PRODUCT_TYPES, productType, "apparel");
    const person = pick(GENDERS, gender, "female");
    const ageText = pick(AGES, age, "adult").replace("her/his", gender === "male" ? "his" : "her");
    const buildText = pick(BUILDS, build, "average");
    const poseText = pick(POSES, pose, "standing");
    const settingText = pick(SETTINGS, setting, "studio");

    // Front view places the product on a model; side/back/neck reuse the generated front photo as reference.
    const prompt = viewKey === "front"
      ? buildFrontPrompt(product, person, ageText, buildText, poseText, settingText)
      : buildAnglePrompt(viewKey, product, backPlain === true);

    const inputImageUrl = await uploadBase64ToAiTemp(imageBase64, `model-shoot-${viewKey}`);

    const data = await kieGenerateImage({
      prompt,
      imageUrls: [inputImageUrl],
      imageSize: "3:4",
    });

    return json(data);
  } catch (e) {
    console.error("ai-model-photoshoot error:", e);
    const aiErr = handleAIError(e, corsHeaders);
    if (aiErr) return aiErr;
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
}));
