import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, callAI, callAIImage, handleAIError } from "../_shared/ai-call.ts";

interface ListingRequest {
  category: string;
  productName: string;
  productDescription: string;
  keyFeatures: string;
  images: string[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { category, productName, productDescription, keyFeatures, images } = await req.json() as ListingRequest;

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

    const prompt = `You are an expert Amazon India product listing writer. Create a listing EXACTLY like the reference format below.

PRODUCT INFORMATION:
Product Name: ${productName}
Category: ${category}
Description: ${productDescription}
Key Features: ${keyFeatures}
${imageAnalysis ? `\nImage Analysis: ${imageAnalysis}` : ''}

CRITICAL: Use ONLY "${productName}" as the product name - NOT "RajaRam" or any example names.

Generate in this EXACT format:

A. FINAL AMAZON TITLE

${productName} [add key features and keywords to reach 75 characters]

Character Count: 75 characters

Title Keywords Used:

[List 5-7 keywords, one per line without bullets]
formal shirt
white cotton shirt for men (natural variation)

B. 5 AMAZON BULLET POINTS
Fabric & Comfort: [150-200 chars about material, comfort. Heavy keyword integration like "cotton shirt for men", "cotton full sleeve shirt for men"]
Formal & Office Ready: [150-200 chars about formal use, office wear. Keywords like "formal shirt for men", "office wear"]
Design & Fit: [150-200 chars about design, fit, style details]
Versatile For Every Occasion: [150-200 chars about occasions - office, casual, wedding, daily wear]
Easy Care, Everyday Value: [150-200 chars about care, sizes, maintenance]

C. AMAZON PRODUCT DESCRIPTION

<strong>${productName}</strong> [opening paragraph 2-3 sentences about who it's for]

<u>Fabric & Comfort</u>
[4-5 sentences with heavy <strong>keyword</strong> integration. Natural flow.]

<u>Design & Style</u>
[4-5 sentences about design, colors, style with <strong>keywords</strong>]

<u>Fit Options</u>
[3-4 sentences about fit types if applicable]

<u>Built for Every Occasion</u>
[5-6 sentences covering office, casual, wedding, daily, festive wear]

<u>Practical Details</u>
[3-4 sentences about pockets, care, durability]

<u>Sizes & Pack</u>
[2-3 sentences about sizes, pack contents]

[Closing line - call to action]

D. BACKEND GENERIC SEARCH TERMS
[SPACE-SEPARATED keywords, NO semicolons. Max 500 chars]
man mens stylish office meeting wedding daily wear casual button down formal occasions work everyday value pocket regular slim solid collar

E. 7 SEO IMAGE FILE NAMES
[brand]-[product]-[feature]-[material].jpg
[product]-front-view-detail.jpg
[product]-[key-feature]-closeup.jpg
[product]-fabric-texture-comfort.jpg
[product]-fit-style-comparison.jpg
[product]-occasion-use-lifestyle.jpg
[product]-size-chart-specifications.jpg

F. COMPLETE KEYWORD COVERAGE AUDIT
[Create a clean table]
Supplied Keyword	Used?	Location	Exact / Natural Variation
[keyword from user input]	YES	Title/Bullet X/Description	Exact

Generate the complete listing now.`;

    const messages = [
      {
        role: "system",
        content: "You are an expert Amazon India listing writer. Generate detailed, keyword-rich listings in the exact format requested. Follow all formatting requirements precisely."
      },
      {
        role: "user",
        content: prompt
      }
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

    // Parse sections from the text
    const sections = {
      title: "",
      titleCharCount: 0,
      titleKeywords: [] as string[],
      bulletPoints: [] as string[],
      description: "",
      backendKeywords: "",
      imageFilenames: [] as string[],
      keywordAudit: ""
    };

    // Extract Title
    const titleMatch = fullText.match(/A\.\s*FINAL AMAZON TITLE\s*\n\n([^\n]+)\s*\n\n?Character Count:\s*(\d+)/s);
    if (titleMatch) {
      sections.title = titleMatch[1].trim();
      sections.titleCharCount = parseInt(titleMatch[2]);
    }

    // Extract Title Keywords
    const titleKeywordsMatch = fullText.match(/Title Keywords Used:\s*\n((?:[^\n]+\n)*?)(?=\n?B\.)/s);
    if (titleKeywordsMatch) {
      sections.titleKeywords = titleKeywordsMatch[1].trim().split('\n').filter(k => k.trim());
    }

    // Extract Bullet Points
    const bulletSection = fullText.match(/B\.\s*5 AMAZON BULLET POINTS\s*\n((?:.|\n)*?)(?=C\.|$)/s);
    if (bulletSection) {
      const bullets = bulletSection[1].trim().split(/\n(?=[A-Z][a-z]+ &)/);
      sections.bulletPoints = bullets.filter(b => b.trim()).map(b => b.trim());
    }

    // Extract Description
    const descMatch = fullText.match(/C\.\s*AMAZON PRODUCT DESCRIPTION\s*\n((?:.|\n)*?)(?=D\.|$)/s);
    if (descMatch) {
      sections.description = descMatch[1].trim();
    }

    // Extract Backend Keywords
    const backendMatch = fullText.match(/D\.\s*BACKEND GENERIC SEARCH TERMS\s*\n([^\n]+)/);
    if (backendMatch) {
      sections.backendKeywords = backendMatch[1].trim();
    }

    // Extract Image Filenames
    const imageSection = fullText.match(/E\.\s*7 SEO IMAGE FILE NAMES\s*\n((?:[^\n]+\n){7})/s);
    if (imageSection) {
      sections.imageFilenames = imageSection[1].trim().split('\n').map(f => f.replace(/^\d+\.\s*/, '').trim());
    }

    // Extract Keyword Audit
    const auditMatch = fullText.match(/F\.\s*COMPLETE KEYWORD COVERAGE AUDIT\s*\n((?:.|\n)*?)$/s);
    if (auditMatch) {
      sections.keywordAudit = auditMatch[1].trim();
    }

    // Return structured data
    const listingData = {
      category,
      productName,
      title: sections.title,
      titleCharCount: sections.titleCharCount,
      titleKeywords: sections.titleKeywords,
      highlights: sections.title, // For compatibility
      bulletPoints: sections.bulletPoints,
      description: sections.description,
      keywords: sections.titleKeywords, // For compatibility
      backendKeywords: sections.backendKeywords,
      imageUrls: sections.imageFilenames,
      imageRecommendations: sections.imageFilenames,
      keywordAudit: sections.keywordAudit,
      fullText: fullText // Include full formatted text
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
});