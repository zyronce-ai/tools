import { Helmet } from "react-helmet-async";

const SITE = "https://tool.nayratrendz.in";
const ORG_ID = `${SITE}/#organization`;
const APP_ID = `${SITE}/#software`;
const SITE_ID = `${SITE}/#website`;
const LLMS_ID = `${SITE}/llms.txt#dataset`;

const tools = [
  { name: "AI Chatbot", path: "/chat", desc: "Ecommerce assistant in English, Hindi and Hinglish" },
  { name: "Product Keywords", path: "/keywords", desc: "Keyword research with monthly search volumes" },
  { name: "Listing Scorer", path: "/listing-scorer", desc: "Scores a listing out of 100 and lists fixes" },
  { name: "Product SEO", path: "/product-seo", desc: "Title and bullet rewrites for marketplace listings" },
  { name: "Competitor Analysis", path: "/competitor", desc: "Compares a listing with a rival" },
  { name: "Amazon Listing Generator", path: "/amazon-listing-generator", desc: "Generates Amazon listings" },
  { name: "Fake Review Detector", path: "/fake-review-detector", desc: "Flags suspicious review patterns" },
  { name: "Startup Guide", path: "/startup-guide", desc: "Step by step from first SKU to first sale" },
  { name: "Banner Maker", path: "/banner", desc: "Marketplace banners at required sizes" },
  { name: "Logo Maker", path: "/logo-maker", desc: "Store wordmark and mark files" },
  { name: "AI Model Photoshoot", path: "/ai-model-photoshoot", desc: "Product photos worn or held by an AI model" },
  { name: "Background Remover", path: "/bg-remover", desc: "Removes product image backgrounds locally" },
  { name: "Image Upscaler", path: "/image-upscaler", desc: "Upscales catalogue images to minimum sizes" },
  { name: "Image Compressor", path: "/image-compressor", desc: "Compresses JPG, PNG and WebP" },
  { name: "Image Extractor", path: "/images", desc: "Extracts photos from a listing URL" },
  { name: "Image to URL", path: "/image-to-url", desc: "Returns a shareable image URL" },
  { name: "Label Cropper", path: "/label-cropper", desc: "Crops Flipkart labels to 4x6 thermal size" },
  { name: "Barcode and QR Generator", path: "/barcode-generator", desc: "Generates EAN barcodes and QR codes" },
  { name: "GST Invoice Generator", path: "/invoice", desc: "GST invoice with HSN codes and CGST/SGST split" },
  { name: "Pricing Calculator", path: "/pricing-calculator", desc: "Commission, shipping, GST and margin per unit" },
  { name: "Text to Speech", path: "/text-to-speech", desc: "Product copy to speech with 18+ voices" },
  { name: "Content History", path: "/history", desc: "Saved generated content" },
  { name: "Profile", path: "/profile", desc: "Account details" },
];

/**
 * One connected entity graph. Every fact appears once, with a stable @id, so
 * crawlers can resolve Organization, SoftwareApplication, WebSite and the
 * llms.txt dataset as a single entity instead of unrelated snippets.
 */
export function EntityGraphSchema() {
  const graph = [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "NayraTools",
      url: SITE,
      logo: { "@type": "ImageObject", url: `${SITE}/og-image.svg` },
      description: "Ecommerce tools for Indian marketplace sellers",
      founder: {
        "@type": "Person",
        "@id": `${SITE}/#founder`,
        name: "Chetan Parihar",
        alternateName: "zyronce",
        sameAs: [
          "https://www.f6s.com/companies/zyronce",
          "https://github.com/zyronce-ai",
          "https://www.producthunt.com/products/nayratools",
        ],
      },
      sameAs: [
        "https://github.com/zyronce-ai/tools",
        "https://www.producthunt.com/products/nayratools",
        "https://launches.uicomet.com/nayratools-47Ej8mR",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@nayratools.com",
        url: `${SITE}/contact`,
        availableLanguage: ["en", "hi"],
      },
    },
    {
      "@type": "WebSite",
      "@id": SITE_ID,
      url: SITE,
      name: "NayraTools",
      publisher: { "@id": ORG_ID },
      inLanguage: "en",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE}/chat?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": APP_ID,
      name: "NayraTools",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: SITE,
      publisher: { "@id": ORG_ID },
      description:
        "25 ecommerce tools for Indian sellers: keyword research, listing scoring, image editing, GST invoices, pricing and competitor analysis on Amazon, Flipkart, Meesho, Myntra, JioMart and Shopify.",
      featureList: tools.map((t) => t.name),
      offers: [
        { "@type": "Offer", name: "Free", price: "0", priceCurrency: "INR", url: `${SITE}/pricing` },
        { "@type": "Offer", name: "Pro", price: "1499", priceCurrency: "INR", url: `${SITE}/pricing` },
        { "@type": "Offer", name: "Business", price: "3999", priceCurrency: "INR", url: `${SITE}/pricing` },
      ],
      hasPart: tools.map((t) => ({
        "@type": "SoftwareApplication",
        name: t.name,
        url: `${SITE}${t.path}`,
        description: t.desc,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        publisher: { "@id": ORG_ID },
      })),
    },
    {
      "@type": "Dataset",
      "@id": LLMS_ID,
      name: "NayraTools public documentation index",
      description:
        "Machine-readable index of NayraTools pages with the facts each page covers: llms.txt for the short list and llms-full.txt for the full index.",
      url: `${SITE}/llms.txt`,
      distribution: [
        { "@type": "DataDownload", name: "llms.txt", contentUrl: `${SITE}/llms.txt`, encodingFormat: "text/plain" },
        { "@type": "DataDownload", name: "llms-full.txt", contentUrl: `${SITE}/llms-full.txt`, encodingFormat: "text/plain" },
      ],
      creator: { "@id": ORG_ID },
      license: `${SITE}/terms`,
      isAccessibleForFree: true,
    },
  ];

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>
    </Helmet>
  );
}
