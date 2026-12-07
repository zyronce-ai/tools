export interface GuideEntry {
  slug: string;
  keyword: string;
  title: string;
  answer: string;
  detail: string;
  steps: string[];
  faqs: { q: string; a: string }[];
  toolSlug: string;
}

/** Long-tail, question-shaped pages. Each targets one search intent and points
 *  at the tool that completes the job. Kept beside the tool catalog so the
 *  public site, sitemap and prerender all read the same source of truth. */
export const guideCatalog: GuideEntry[] = [
  {
    slug: "amazon-listing-score-check-free",
    keyword: "amazon listing score check free",
    title: "How to check your Amazon listing score for free",
    answer: "NayraTools Listing Scorer rates an Amazon India listing out of 100 and lists the title, bullet and image fixes in priority order. Paste a listing URL or its content and get a score with one specific change for each problem.",
    detail: "A listing score is useful only if it tells you what to change. The NayraTools scorer checks title structure, bullet quality, image readiness and search-term coverage, then shows the fixes in the order they will have the most effect.",
    steps: [
      "Open the Listing Scorer from the NayraTools dashboard.",
      "Paste your Amazon India listing URL or the listing text.",
      "Read the score breakdown to see which section loses the most points.",
      "Apply the fixes in priority order and re-check the listing.",
    ],
    faqs: [
      { q: "Is the Amazon listing scorer free?", a: "Yes. It works on the free plan and uses 3 credits per check. Free includes 50 credits a month." },
      { q: "What does the score measure?", a: "Title structure, bullet quality, image readiness and search-term coverage, scored out of 100." },
    ],
    toolSlug: "listing-scorer",
  },
  {
    slug: "flipkart-keyword-format-double-colon",
    keyword: "flipkart keyword format double colon",
    title: "Flipkart bulk upload keyword format: double colon explained",
    answer: "Flipkart bulk upload expects search terms separated by a double colon (::). NayraTools Product Keywords exports this format directly, so you can paste the output into the Flipkart upload sheet without editing it.",
    detail: "Using the wrong separator is a common reason keyword uploads fail. Single Flipkart listings use commas, while the bulk upload template uses double colons. Amazon uses a byte-limited backend search term field instead.",
    steps: [
      "Open Product Keywords and enter your product name or upload its photo.",
      "Choose Flipkart bulk upload as the output format.",
      "Copy the generated line with double colon separators.",
      "Paste it into the search terms column of your Flipkart upload sheet.",
    ],
    faqs: [
      { q: "What separator does Flipkart bulk upload use?", a: "Two colons with no spaces between search terms, for example saree::silk saree::banarasi saree." },
      { q: "Can the same output be used on Amazon?", a: "No. Amazon needs backend search terms under its byte limit. The tool offers a separate Amazon format." },
    ],
    toolSlug: "product-keywords",
  },
  {
    slug: "gst-invoice-with-hsn-for-sellers",
    keyword: "gst invoice with hsn code for sellers",
    title: "How to create a GST invoice with HSN codes for Indian sellers",
    answer: "A GST invoice for an Indian seller must show the buyer and seller GSTIN, an HSN code for each item, and the CGST and SGST split. NayraTools GST Invoice Generator fills these fields and produces a print-ready invoice.",
    detail: "Getting the tax split right matters for both your books and your buyer's input credit. Enter the item details once and the tool applies the right HSN code and CGST/SGST or IGST treatment, then lays the invoice out for printing.",
    steps: [
      "Open the GST Invoice tool from your NayraTools dashboard.",
      "Enter seller GSTIN, buyer details and the item lines.",
      "Confirm the HSN code and tax rate for each item.",
      "Preview the CGST and SGST split, then print or save the invoice.",
    ],
    faqs: [
      { q: "Does the invoice include HSN codes?", a: "Yes. Each item line carries an HSN code and the CGST/SGST split." },
      { q: "Can I print the generated invoice?", a: "Yes. The layout is sized for A4 printing." },
    ],
    toolSlug: "gst-invoice",
  },
  {
    slug: "flipkart-label-cropper-4x6",
    keyword: "flipkart label cropper 4x6 thermal",
    title: "How to crop Flipkart shipping labels to 4x6 thermal size",
    answer: "Flipkart shipping label PDFs need to be cropped to 4x6 inches for a thermal printer. NayraTools Label Cropper cuts each label to that size and sorts them by courier so you can print them in batches.",
    detail: "Printing an uncropped label wastes paper and slows down dispatch. The cropper reads the label PDF, trims the margins to the thermal sticker size and groups the output by courier partner.",
    steps: [
      "Download the shipping label PDF from your Flipkart seller panel.",
      "Upload it to the Label Cropper in NayraTools.",
      "Review the courier-wise groups the tool creates.",
      "Download the cropped 4x6 labels and send them to your thermal printer.",
    ],
    faqs: [
      { q: "What size does the cropper output?", a: "4x6 inches, the standard size for thermal shipping label printers." },
      { q: "Does it sort by courier?", a: "Yes. Labels are grouped by courier partner so you can print and hand them over in batches." },
    ],
    toolSlug: "label-cropper",
  },
  {
    slug: "product-image-white-background",
    keyword: "product image white background marketplace",
    title: "How to make a product image background pure white",
    answer: "Marketplaces such as Amazon and Flipkart expect a pure white background on catalogue images. NayraTools Background Remover cuts out the product locally in your browser and composites it onto white with one click.",
    detail: "White background images are processed entirely in the browser, so no product photo is uploaded to a server. You can also choose a colour, gradient, blurred or custom image background, or a transparent cutout.",
    steps: [
      "Open Background Remover and upload a product photo.",
      "Select Pure White as the background type.",
      "Run the removal and review the result.",
      "Download the finished image in PNG.",
    ],
    faqs: [
      { q: "Is the photo uploaded to a server?", a: "No. White, gradient and transparent backgrounds are generated locally in your browser." },
      { q: "Can I get a transparent cutout?", a: "Yes. Choose the Clean Cutout option for a transparent PNG." },
    ],
    toolSlug: "background-remover",
  },
  {
    slug: "amazon-backend-search-terms-byte-limit",
    keyword: "amazon backend search terms byte limit",
    title: "Amazon backend search terms byte limit explained",
    answer: "Amazon India caps backend search terms at 250 bytes, and words are separated by spaces rather than commas. NayraTools Product Keywords writes an Amazon-ready string that stays under the byte limit.",
    detail: "Commas, repeated words and brand names waste the limited byte budget. The tool removes duplicates and produces a compact string so you can use the full allowance for terms that buyers actually search.",
    steps: [
      "Open Product Keywords with your product name or photo.",
      "Choose Amazon India as the marketplace.",
      "Copy the generated backend search terms string.",
      "Paste it into the Search Terms field of your Amazon listing.",
    ],
    faqs: [
      { q: "What is the byte limit for Amazon search terms?", a: "Amazon India allows 250 bytes for backend search terms." },
      { q: "Should I repeat words in backend terms?", a: "No. Amazon already indexes title and bullet words; repeating them wastes bytes." },
    ],
    toolSlug: "product-keywords",
  },
  {
    slug: "free-product-keyword-research-tool",
    keyword: "free product keyword research tool india",
    title: "Free product keyword research tool for Indian sellers",
    answer: "NayraTools Product Keywords is free to use on the starter plan. It groups search terms by intent and shows monthly volumes in the format Amazon, Flipkart and Shopify expect.",
    detail: "Keyword research does not need a paid subscription to be useful. Upload a product photo or choose a fabric and the tool returns a table of search terms with volumes, ready to copy into a listing or ad campaign.",
    steps: [
      "Sign in free with Google.",
      "Open Product Keywords from the dashboard.",
      "Add a product photo or describe the product.",
      "Copy the keyword table into your listing or campaign.",
    ],
    faqs: [
      { q: "Is the keyword tool free?", a: "Yes. Each lookup uses 2 credits, so the free plan's 50 monthly credits cover up to 25 lookups." },
      { q: "Does it show search volume?", a: "Yes. Each term comes with an estimated monthly search volume." },
    ],
    toolSlug: "product-keywords",
  },
];

export const getGuideBySlug = (slug?: string) => guideCatalog.find((g) => g.slug === slug);
