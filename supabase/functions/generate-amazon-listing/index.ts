import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { withGuard } from "../_shared/guard.ts";
import { parseListing } from "./parse.ts";
import { buildListingPrompt, LIMITS, parseKeywords } from "./prompt.ts";
import { corsHeaders, callAI, callAIImage, handleAIError } from "../_shared/ai-call.ts";

interface ListingRequest {
  category: string;
  productName: string;
  brand?: string;
  productDescription: string;
  keyFeatures: string;
  keywords?: string[] | string;
  tone?: string;
  marketplace?: string;
  images: string[];
}

serve(withGuard("generate-amazon-listing", async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json() as ListingRequest;
    const { category, productName, productDescription, keyFeatures, images } = body;
    const tone = body.tone || "Professional";
    const marketplace = body.marketplace || "in";

    // If images provided, analyze them with vision API
    let imageAnalysis = "";
    if (images && images.length > 0) {
      try {
        console.log(`Analyzing ${images.length} images with vision API...`);

        const visionMessages = [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze these product images and provide detailed observations about:
- Colors, materials, textures visible
- Design elements and quality indicators
- Use cases and occasions based on appearance
- Additional keywords from visual features

Be specific and detailed.`
              },
              ...images.map((img) => ({
                type: "image_url",
                image_url: { url: img }
              }))
            ]
          }
        ];

        const visionResponse = await callAIImage(visionMessages);
        if (visionResponse && visionResponse.choices && visionResponse.choices[0]) {
          imageAnalysis = visionResponse.choices[0].message?.content || "";
          console.log("Image analysis complete");
        }
      } catch (e) {
        console.warn("Image analysis failed, continuing without it:", e);
      }
    }

    const prompt = buildListingPrompt({
      category,
      productName,
      brand: body.brand,
      productDescription,
      keyFeatures,
      keywords: parseKeywords(body.keywords),
      tone,
      marketplace,
      imageAnalysis,
    });

    const messages = [
      {
        role: "system",
        content:
          "You are an Amazon listing writer working to the amazon-listing-optimization spec. " +
          "You always return the sections in order, each bullet on its own line, and you never exceed the character limits given.",
      },
      {
        role: "user",
        content: prompt,
      },
    ];

    const response = await callAI(messages);

    if (!response.ok) {
      throw new Error(`AI request failed: ${response.status}`);
    }

    // Read the streaming response
    const responseText = await response.text();
    console.log("Raw response length:", responseText.length);

    // Parse text from SSE response
    let fullText = "";
    const lines = responseText.split("\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6).trim();
        if (data && data !== "[DONE]") {
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) fullText += content;
          } catch {
            // Continue parsing
          }
        }
      }
    }

    console.log("Parsed text length:", fullText.length);
    console.log("First 500 chars:", fullText.substring(0, 500));

    const sections = parseListing(fullText, { tone, marketplace });

    // Coverage percent, the headline number the skill asks for
    const coverage = sections.keywordCoverage;
    const covered = coverage.filter((r) => r.inTitle && r.inBullets && r.inDescription).length;
    const coveragePercent = coverage.length ? Math.round((covered / coverage.length) * 100) : 0;

    // Return structured data
    const listingData = {
      category,
      productName,
      brand: body.brand || "",
      tone,
      marketplace,
      limits: LIMITS,
      title: sections.title,
      // The model's own count drifts; the real length is what Seller Central measures
      titleCharCount: sections.title.length,
      titleKeywords: sections.titleKeywords,
      highlights: sections.title,
      bulletPoints: sections.bulletPoints,
      description: sections.description,
      keywords: sections.titleKeywords,
      backendKeywords: sections.backendKeywords,
      imageUrls: sections.imageFilenames,
      imageRecommendations: sections.imageFilenames,
      keywordCoverage: coverage,
      coveragePercent,
      keywordAudit: sections.keywordAudit,
      fullText,
    };

    console.log("Listing generated successfully");

    return new Response(JSON.stringify(listingData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Error generating listing:", e);
    const aiErr = handleAIError(e, corsHeaders);
    if (aiErr) return aiErr;
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Failed to generate listing" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
}));
