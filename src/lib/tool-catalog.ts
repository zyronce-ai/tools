export interface ToolEntry {
  slug: string;
  name: string;
  category: "Listings" | "Images" | "Finance" | "Research" | "Assistant";
  appPath: string;
  answer: string;
  detail: string;
  output: string;
  audience: string;
  marketplace: string;
  faqs: { q: string; a: string }[];
}

/** Public, crawlable descriptions of every tool. The actual tool sits behind
 *  login; this catalog gives search engines and AI systems a stable page to
 *  cite without exposing user data. */
export const toolCatalog: ToolEntry[] = [
  {
    slug: "ai-chatbot",
    name: "AI Chatbot for Ecommerce Sellers",
    category: "Assistant",
    appPath: "/chat",
    answer: "NayraTools AI Chatbot answers listing, GST and pricing questions in English, Hindi and Hinglish.",
    detail: "Ask a question in plain language and get an answer grounded in marketplace practice: how to write a title, which HSN code applies, or how to price a product after platform commission.",
    output: "Direct answers with steps you can apply to a live listing or invoice.",
    audience: "New and growing sellers who need an answer without reading a long guide.",
    marketplace: "Amazon India, Flipkart, Meesho, Myntra, JioMart, Shopify",
    faqs: [
      { q: "Does the NayraTools chatbot understand Hindi?", a: "Yes. It answers in Hindi, English and Hinglish, so you can ask a question the way you speak." },
      { q: "Is the chatbot free?", a: "Yes. Each message uses 1 credit and the free plan includes 50 credits a month, no card required." },
    ],
  },
  {
    slug: "product-keywords",
    name: "Product Keyword Research Tool",
    category: "Listings",
    appPath: "/keywords",
    answer: "NayraTools Product Keywords returns search terms with monthly volumes in the format each marketplace expects.",
    detail: "Upload a product photo or choose a fabric and the tool groups search terms by intent. Flipkart bulk upload gets double colons, single listings get comma-separated terms and Amazon gets search terms under its byte limit.",
    output: "A keyword table with monthly search volume and marketplace-ready formatting.",
    audience: "Sellers writing titles, bullets and ad campaigns.",
    marketplace: "Amazon India, Flipkart, Shopify",
    faqs: [
      { q: "What keyword format does Flipkart need?", a: "Flipkart bulk upload uses double colons between search terms. The tool exports that format directly." },
      { q: "Can I use the keywords on Amazon?", a: "Yes. Amazon output stays under the backend search term byte limit." },
    ],
  },
  {
    slug: "listing-scorer",
    name: "Product Listing Scorer",
    category: "Listings",
    appPath: "/listing-scorer",
    answer: "NayraTools Listing Scorer rates a product listing out of 100 and lists the title, bullet and image fixes in priority order.",
    detail: "Paste a live listing URL or its content. The score breaks down what is working and what is holding the listing back, with one specific change for each problem.",
    output: "A numeric score, a breakdown and an ordered fix list.",
    audience: "Sellers who have a listing live but are not getting enough clicks or conversions.",
    marketplace: "Amazon India, Flipkart, Meesho",
    faqs: [
      { q: "What does the listing score measure?", a: "It checks title structure, bullet quality, image readiness and search-term coverage, then scores the listing out of 100." },
      { q: "Do I need to be a paid user?", a: "No. The scorer works on every plan and uses 3 credits per check. Free includes 50 credits a month." },
    ],
  },
  {
    slug: "product-seo",
    name: "Product SEO Analyzer",
    category: "Listings",
    appPath: "/product-seo",
    answer: "NayraTools Product SEO checks a marketplace listing and returns rewritten titles and bullets for better search visibility.",
    detail: "The analyzer compares your listing against marketplace search behaviour and suggests concrete rewrites instead of generic advice.",
    output: "An SEO score, rewritten title and rewritten bullet points.",
    audience: "Sellers who want to improve search ranking without guessing keywords.",
    marketplace: "Amazon India, Flipkart",
    faqs: [
      { q: "Does Product SEO work for Flipkart?", a: "Yes. It checks both Amazon India and Flipkart listings." },
    ],
  },
  {
    slug: "competitor-analysis",
    name: "Competitor Analysis Tool",
    category: "Listings",
    appPath: "/competitor",
    answer: "NayraTools Competitor Analysis compares your listing with a rival and surfaces pricing, keyword and content gaps.",
    detail: "Enter your listing and a competitor's. The tool shows where the rival ranks better and which parts of your listing need work.",
    output: "A side-by-side gap report covering price, keywords and content.",
    audience: "Sellers entering a competitive category.",
    marketplace: "Amazon India, Flipkart, Meesho",
    faqs: [
      { q: "Is competitor analysis in the free plan?", a: "No. It is included in Pro (₹399 for 30 days) and Business (₹999 for 30 days) and uses 3 credits per analysis." },
    ],
  },
  {
    slug: "amazon-listing-generator",
    name: "Amazon Listing Generator",
    category: "Listings",
    appPath: "/amazon-listing-generator",
    answer: "NayraTools Amazon Listing Generator writes a complete Amazon listing from product inputs: title, bullets, description and search terms.",
    detail: "Give the tool a product name, fabric or key feature, and it produces a marketplace-ready draft within Amazon's title and search-term limits.",
    output: "Title, five bullets, description and backend search terms.",
    audience: "Sellers launching a new SKU on Amazon India.",
    marketplace: "Amazon India",
    faqs: [
      { q: "Does it follow Amazon title limits?", a: "Yes. The generated title and search terms follow Amazon India's current limits." },
    ],
  },
  {
    slug: "fake-review-detector",
    name: "Fake Review Detector",
    category: "Research",
    appPath: "/fake-review-detector",
    answer: "NayraTools Fake Review Detector flags review patterns that warrant a second look.",
    detail: "The tool reads review sequences and timing patterns, then highlights the ones that look unusual so a seller can review them manually.",
    output: "A list of flagged review patterns with a short reason for each.",
    audience: "Sellers investigating suspicious rating changes.",
    marketplace: "Amazon India, Flipkart",
    faqs: [
      { q: "Is this a guarantee of fake reviews?", a: "No. It flags patterns for manual review; it does not make a legal determination." },
    ],
  },
  {
    slug: "startup-guide",
    name: "Ecommerce Startup Guide",
    category: "Research",
    appPath: "/startup-guide",
    answer: "NayraTools Startup Guide gives a step-by-step plan from business idea to first sale for a new ecommerce seller.",
    detail: "Enter any business idea and the guide covers investment estimate, sourcing, listing setup and first-sale steps in plain language.",
    output: "A phased plan with estimated investment and next actions.",
    audience: "First-time sellers and small business owners.",
    marketplace: "Amazon India, Flipkart, Meesho, Shopify",
    faqs: [
      { q: "Is the startup guide free?", a: "Yes. It works on the free plan and uses 2 credits per guide." },
    ],
  },
  {
    slug: "banner-maker",
    name: "Promotional Banner Maker",
    category: "Images",
    appPath: "/banner",
    answer: "NayraTools Banner Maker creates promotional banners at the exact pixel sizes required by each marketplace.",
    detail: "Enter a product name and offer text, choose a marketplace, and download a banner sized for that platform.",
    output: "A downloadable PNG at the selected marketplace size.",
    audience: "Sellers running offers or festive campaigns.",
    marketplace: "Amazon India, Flipkart, Meesho, Myntra",
    faqs: [
      { q: "Can I choose the banner size?", a: "Yes. Pick the marketplace and the tool uses its required pixel dimensions." },
    ],
  },
  {
    slug: "logo-maker",
    name: "Store Logo Maker",
    category: "Images",
    appPath: "/logo-maker",
    answer: "NayraTools Logo Maker generates a wordmark and mark for a new online store.",
    detail: "Describe the store and get a simple, usable logo without hiring a designer for the first version.",
    output: "Downloadable logo files for store and social profiles.",
    audience: "New sellers setting up a brand identity.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "Can I edit the logo later?", a: "Yes. Regenerate with a different description and download a new version." },
    ],
  },
  {
    slug: "ai-model-photoshoot",
    name: "AI Model Photoshoot",
    category: "Images",
    appPath: "/ai-model-photoshoot",
    answer: "NayraTools AI Model Photoshoot places your product on an AI-generated model for catalogue and social photos.",
    detail: "Upload a product photo, choose the product type, model, pose and setting, and get a model photo without booking a shoot.",
    output: "A downloadable model photo of your product.",
    audience: "Fashion, jewellery and accessory sellers who need on-model images.",
    marketplace: "Amazon India, Flipkart, Meesho, Myntra, Instagram",
    faqs: [
      { q: "Will the product look the same?", a: "The prompt tells the model to keep the product's colour, print and design. Check the result before uploading, since AI can change small details." },
      { q: "Are the models real people?", a: "No. The models are AI-generated and do not depict any real person." },
    ],
  },
  {
    slug: "background-remover",
    name: "Product Background Remover",
    category: "Images",
    appPath: "/bg-remover",
    answer: "NayraTools Background Remover removes product photo backgrounds in the browser, with transparent, colour, gradient, blur and custom image backgrounds.",
    detail: "Everything runs in your browser with a local segmentation model, using the GPU when available. Batch up to 20 images, export at 1:1 or 4:5 marketplace sizes with auto-centring, padding and a soft shadow.",
    output: "A clean catalogue image ready to download.",
    audience: "Sellers preparing product photos for upload.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "Does my image leave the browser?", a: "No. The segmentation runs locally in your browser for every option." },
    ],
  },
  {
    slug: "image-upscaler",
    name: "Image Upscaler",
    category: "Images",
    appPath: "/image-upscaler",
    answer: "NayraTools Image Upscaler enlarges catalogue photos with a local model to meet marketplace minimum dimensions.",
    detail: "Upload a small product photo and upscale it without a hosted AI call, so the image stays on your device.",
    output: "A larger, sharper image file for catalogue upload.",
    audience: "Sellers whose product photos are below platform size minimums.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "Is the upscaling done on my device?", a: "Yes. The model runs locally in the browser." },
    ],
  },
  {
    slug: "image-compressor",
    name: "Image Compressor",
    category: "Images",
    appPath: "/image-compressor",
    answer: "NayraTools Image Compressor shrinks JPG, PNG and WebP files with a visible reduction percentage.",
    detail: "Compress catalogue images before upload so pages load faster without visible quality loss.",
    output: "A smaller image file and the percentage saved.",
    audience: "Sellers with large product photo files.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "Which formats are supported?", a: "JPG, PNG and WebP." },
    ],
  },
  {
    slug: "image-extractor",
    name: "Product Image Extractor",
    category: "Images",
    appPath: "/images",
    answer: "NayraTools Image Extractor pulls product photos from a marketplace listing URL.",
    detail: "Paste a live listing link and get the product images without saving them one by one.",
    output: "Downloadable product photos from the listing.",
    audience: "Sellers researching how competitors present their products.",
    marketplace: "Amazon India, Flipkart, Meesho",
    faqs: [
      { q: "Can I extract images from any listing?", a: "The tool supports Amazon India, Flipkart and Meesho listing URLs." },
    ],
  },
  {
    slug: "image-to-url",
    name: "Image to URL",
    category: "Images",
    appPath: "/image-to-url",
    answer: "NayraTools Image to URL uploads an image and returns a shareable link.",
    detail: "Useful when a marketplace or a buyer needs a direct image link instead of a file attachment.",
    output: "A shareable URL for the uploaded image.",
    audience: "Sellers who need to share product photos quickly.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "Is the link permanent?", a: "The link stays available while the image is stored in your account." },
    ],
  },
  {
    slug: "label-cropper",
    name: "Flipkart Label Cropper",
    category: "Finance",
    appPath: "/label-cropper",
    answer: "NayraTools Label Cropper cuts Flipkart shipping label PDFs down to 4x6 thermal sticker size and sorts them by courier.",
    detail: "Upload a label PDF and get print-ready stickers grouped by courier, NPP, sold by or parcel size.",
    output: "4x6 thermal-size label files sorted for printing.",
    audience: "Sellers printing shipping labels in bulk.",
    marketplace: "Flipkart",
    faqs: [
      { q: "What size does it crop to?", a: "4x6 inch thermal sticker size." },
    ],
  },
  {
    slug: "barcode-generator",
    name: "Barcode and QR Generator",
    category: "Finance",
    appPath: "/barcode-generator",
    answer: "NayraTools Barcode and QR Generator creates EAN barcodes and QR codes for retail product labels.",
    detail: "Enter a product identifier and download a print-ready barcode or QR code.",
    output: "Downloadable barcode or QR image.",
    audience: "Sellers packaging products for retail or warehouse use.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "Which barcode formats are supported?", a: "EAN barcodes and QR codes for product labels." },
    ],
  },
  {
    slug: "gst-invoice",
    name: "GST Invoice Generator",
    category: "Finance",
    appPath: "/invoice",
    answer: "NayraTools GST Invoice Generator creates GST-compliant invoices with HSN codes and a CGST/SGST split, ready to print.",
    detail: "Enter buyer, seller and item details and the tool applies the right HSN code and tax split for an Indian GST invoice.",
    output: "A print-ready GST invoice with HSN, CGST and SGST lines.",
    audience: "Indian sellers who need a tax invoice for every order.",
    marketplace: "India (GST)",
    faqs: [
      { q: "Does it include HSN codes?", a: "Yes. The invoice includes HSN codes and the CGST/SGST split." },
      { q: "Can I print it?", a: "Yes. The layout is designed for printing." },
    ],
  },
  {
    slug: "pricing-calculator",
    name: "Ecommerce Pricing Calculator",
    category: "Finance",
    appPath: "/pricing-calculator",
    answer: "NayraTools Pricing Calculator works out platform commission, shipping, GST and profit margin per unit.",
    detail: "Enter cost, price and marketplace, then see the real margin after fees instead of guessing.",
    output: "A per-unit breakdown of fees, tax and margin.",
    audience: "Sellers deciding a final selling price.",
    marketplace: "Amazon India, Flipkart, Meesho, Shopify",
    faqs: [
      { q: "Does it include GST?", a: "Yes. GST is part of the per-unit calculation." },
    ],
  },
  {
    slug: "text-to-speech",
    name: "Text to Speech for Product Videos",
    category: "Research",
    appPath: "/text-to-speech",
    answer: "NayraTools Text to Speech converts product copy into speech with more than 18 AI voices.",
    detail: "Paste a product description and generate a voiceover track for a product video.",
    output: "A downloadable audio track in the chosen voice.",
    audience: "Sellers making short product videos.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "How many voices are available?", a: "More than 18 AI voices are available." },
    ],
  },
  {
    slug: "content-history",
    name: "Content History",
    category: "Assistant",
    appPath: "/history",
    answer: "NayraTools Content History shows the keywords, listings and other content you generated previously.",
    detail: "Everything you generate is saved to your account so you can reuse it instead of starting over.",
    output: "A searchable list of saved outputs.",
    audience: "Sellers running many listings at once.",
    marketplace: "All marketplaces",
    faqs: [
      { q: "Where is history stored?", a: "Generated content is saved to your NayraTools account." },
    ],
  },
];

export function getToolBySlug(slug?: string) {
  return toolCatalog.find((tool) => tool.slug === slug);
}



