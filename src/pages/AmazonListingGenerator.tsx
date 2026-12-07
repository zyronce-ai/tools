import { edgeFetch } from "@/lib/edge";
import { useState, useRef } from "react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { ToolPageHeader } from "@/components/ToolPageHeader";
import { Loader2, Copy, Download, X, Image as ImageIcon, Upload, Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ListingData {
  category: string;
  productName: string;
  title: string;
  titleCharCount: number;
  titleKeywords: string[];
  highlights: string;
  bulletPoints: string[];
  description: string;
  keywords: string[];
  backendKeywords: string;
  imageUrls: string[];
  imageRecommendations?: string[];
  keywordAudit?: string;
  fullText?: string;
}

/**
 * The backend normally returns clean arrays, but older deployments returned the
 * whole bullet block as one string. Split it on the client too so the page never
 * renders a single wall of text.
 */
function normalizeBullets(raw: string[] | string | undefined): string[] {
  if (!raw) return [];
  const items = Array.isArray(raw) ? raw : [raw];

  const labelRe = /(?<=[.!?])\s+(?=[A-Z][A-Za-z']*(?:[\s,&]+[A-Za-z']+){0,4}:\s)/g;
  const out: string[] = [];

  for (const item of items) {
    if (typeof item !== "string") continue;
    const text = item.replace(/\*\*/g, "").replace(/^[-\s•]+/, "").trim();
    if (!text) continue;

    const parts = text.split(labelRe);
    if (parts.length > 1) out.push(...parts.map((p) => p.trim()));
    else out.push(text);
  }

  return out.filter((b) => b.length > 25).slice(0, 5);
}

const CATEGORIES = [
  "Men's Clothing",
  "Women's Clothing",
  "Electronics",
  "Home & Kitchen",
  "Sports & Outdoors",
  "Beauty & Personal Care",
  "Toys & Games",
  "Books",
  "Shoes",
  "Accessories",
];

function BlockHeader({
  index,
  title,
  meta,
  onCopy,
}: {
  index: string;
  title: string;
  meta?: string;
  onCopy?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
      <span className="font-mono text-[10px] text-muted-foreground">{index}</span>
      <span className="text-[13px] font-medium text-foreground">{title}</span>
      {meta && <span className="font-mono text-[10px] text-muted-foreground tnum">{meta}</span>}
      {onCopy && (
        <button
          onClick={onCopy}
          aria-label={`Copy ${title}`}
          className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
        >
          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}

const AmazonListingGenerator = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    category: "",
    productName: "",
    productDescription: "",
    keyFeatures: "",
  });
  const [listingData, setListingData] = useState<ListingData | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages: string[] = [];
      let processed = 0;

      Array.from(files).forEach((file) => {
        // Check file size (max 5MB per image)
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} is too large. Max 5MB per image.`);
          return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            newImages.push(event.target.result as string);
          }
          processed++;

          if (processed === files.length) {
            setUploadedImages((prev) => [...prev, ...newImages]);
            toast.success(`${newImages.length} image(s) uploaded successfully`);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
    toast.success("Image removed");
  };

  const handleGenerateListing = async () => {
    if (!formData.category || !formData.productName || !formData.productDescription) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      // Call Supabase edge function to generate listing
      const response = await edgeFetch(
        "generate-amazon-listing",
        {
          json: ({
            category: formData.category,
            productName: formData.productName,
            productDescription: formData.productDescription,
            keyFeatures: formData.keyFeatures,
            images: uploadedImages,
          }),
        }
      );

      if (!response.ok) {
        let msg = "Failed to generate listing";
        try { msg = (await response.json()).error || msg; } catch { /* ignore */ }
        throw new Error(msg);
      }

      const data = await response.json();
      setListingData({ ...data, bulletPoints: normalizeBullets(data.bulletPoints) });
      setStep(2);
      toast.success("Listing generated successfully!");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to generate listing. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const handleDownloadListing = () => {
    if (!listingData) return;

    // Use full formatted text if available, otherwise create it
    const content = listingData.fullText || `
AMAZON PRODUCT LISTING - ${listingData.productName}
${"=".repeat(80)}

A. FINAL AMAZON TITLE

${listingData.title}

Character Count: ${listingData.titleCharCount || listingData.title.length} characters

Title Keywords Used:
${listingData.titleKeywords.map(k => `- ${k}`).join("\n")}

B. 5 AMAZON BULLET POINTS

${listingData.bulletPoints.map((bp, i) => `${i + 1}. ${bp}`).join("\n\n")}

C. AMAZON PRODUCT DESCRIPTION

${listingData.description}

D. BACKEND GENERIC SEARCH TERMS

${listingData.backendKeywords}

E. 7 SEO IMAGE FILE NAMES

${listingData.imageUrls.map((url, i) => `${i + 1}. ${url}`).join("\n")}

${listingData.keywordAudit ? `\nF. COMPLETE KEYWORD COVERAGE AUDIT\n\n${listingData.keywordAudit}` : ''}
    `;

    const element = document.createElement("a");
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(content));
    element.setAttribute("download", `amazon-listing-${listingData.productName.replace(/\s+/g, "-").toLowerCase()}.txt`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Listing downloaded!");
  };

  const fieldClass =
    "h-10 w-full rounded-lg border border-input bg-card px-3 text-[13px] text-foreground transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/25";
  const labelClass = "mb-1.5 block text-[13px] font-medium text-foreground/85";
  const filled = formData.category && formData.productName.trim() && formData.productDescription.trim();

  return (
    <>
      <SEO
        title="Amazon Listing Generator - NayraTools"
        description="Generate optimized Amazon product listings with titles, bullet points, descriptions, and keywords"
        path="/amazon-listing-generator"
      />

      <div className="mx-auto w-full max-w-3xl">
        <ToolPageHeader
          meta="Amazon India · Listings"
          title="Amazon Listing Generator"
          description="Give the product details once and get a title under the character limit, five bullets, a description, backend search terms and seven SEO image names"
          actions={
            step === 2 ? (
              <Button variant="outline" size="sm" onClick={() => setStep(1)} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                New listing
              </Button>
            ) : undefined
          }
        />

        {step === 1 ? (
            <div className="mt-6 grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>
                      Category <span className="text-primary">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className={cn(fieldClass, "appearance-none")}
                    >
                      <option value="">Select a category</option>
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Product name <span className="text-primary">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      placeholder="e.g. Men's white cotton formal shirt"
                      className={fieldClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Description <span className="text-primary">*</span>
                    </label>
                    <textarea
                      value={formData.productDescription}
                      onChange={(e) => setFormData({ ...formData, productDescription: e.target.value })}
                      placeholder="Material, fit, use and benefits"
                      rows={4}
                      className={cn(fieldClass, "h-auto py-2.5 leading-relaxed")}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Key features and search keywords</label>
                    <textarea
                      value={formData.keyFeatures}
                      onChange={(e) => setFormData({ ...formData, keyFeatures: e.target.value })}
                      placeholder="cotton, full sleeve, formal, office wear, breathable"
                      rows={3}
                      className={cn(fieldClass, "h-auto py-2.5 leading-relaxed")}
                    />
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Comma separated. These get first priority in the title and backend terms
                    </p>
                  </div>

                  <Button onClick={handleGenerateListing} disabled={loading || !filled} className="w-full gap-2">
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                        Writing the listing
                      </>
                    ) : (
                      "Generate listing"
                    )}
                  </Button>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <p className={labelClass}>Product images</p>
                <p className="mb-3 text-[11px] leading-relaxed text-muted-foreground">
                  Optional. The tool reads colour, material and features from them
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {uploadedImages.length === 0 ? (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input text-muted-foreground transition-colors duration-150 hover:border-primary/50 hover:text-foreground"
                  >
                    <Upload className="h-5 w-5" strokeWidth={1.5} />
                    <span className="text-[13px]">Choose images</span>
                    <span className="text-[11px]">Max 5MB each, JPG or PNG</span>
                  </button>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {uploadedImages.map((img, index) => (
                        <div key={index} className="group relative">
                          <img
                            src={img}
                            alt={`Product ${index + 1}`}
                            className="h-20 w-full rounded-md border border-border object-cover"
                          />
                          <button
                            onClick={() => handleRemoveImage(index)}
                            aria-label={`Remove image ${index + 1}`}
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded bg-foreground/75 text-background opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                          >
                            <X className="h-3 w-3" strokeWidth={2} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border text-[12px] text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
                    >
                      <Upload className="h-3 w-3" strokeWidth={1.5} />
                      Add more
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            listingData && (
              <div className="mt-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-secondary/40 px-4 py-3">
                  <Check className="h-3.5 w-3.5 text-primary" strokeWidth={2.25} />
                  <p className="text-[13px] text-foreground/85">
                    Listing ready for <span className="font-medium text-foreground">{listingData.productName}</span>
                  </p>
                  <Button size="sm" variant="outline" onClick={handleDownloadListing} className="ml-auto h-8 gap-1.5">
                    <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Download .txt
                  </Button>
                </div>

                <div className="rounded-xl border border-border bg-card">
                  <BlockHeader
                    index="A"
                    title="Final Amazon title"
                    meta={`${listingData.titleCharCount || listingData.title.length} / 200 characters`}
                    onCopy={() => handleCopyToClipboard(listingData.title, "Title")}
                  />
                  <div className="p-4">
                    <p className="text-[15px] font-medium leading-relaxed text-foreground">{listingData.title}</p>
                    {listingData.titleKeywords?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {listingData.titleKeywords.map((kw, i) => (
                          <span
                            key={i}
                            className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card">
                  <BlockHeader
                    index="B"
                    title="Five bullet points"
                    onCopy={() => handleCopyToClipboard(listingData.bulletPoints.join("\n\n"), "Bullet points")}
                  />
                  <ol className="space-y-3 p-4">
                    {listingData.bulletPoints.map((bp, i) => {
                      const m = bp.match(/^([A-Za-z][A-Za-z' ]*(?:[\s,&]+[A-Za-z' ]+){0,4}):\s*(.+)$/s);
                      return (
                        <li key={i} className="flex gap-3">
                          <span className="mt-0.5 font-mono text-[11px] text-primary tnum">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="text-[13px] leading-relaxed text-foreground/85">
                            {m ? (
                              <>
                                <span className="font-medium text-foreground">{m[1]}:</span> {m[2]}
                              </>
                            ) : (
                              bp
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="rounded-xl border border-border bg-card">
                  <BlockHeader
                    index="C"
                    title="Product description"
                    onCopy={() => handleCopyToClipboard(listingData.description, "Description")}
                  />
                  <div
                    className="prose prose-sm max-w-none p-4 text-[13px] leading-relaxed text-foreground/85 prose-strong:font-medium prose-strong:text-foreground"
                    dangerouslySetInnerHTML={{
                      __html: listingData.description.replace(
                        /<u>/g,
                        '<u class="underline decoration-primary/50 underline-offset-2">',
                      ),
                    }}
                  />
                </div>

                <div className="rounded-xl border border-border bg-card">
                  <BlockHeader
                    index="D"
                    title="Backend search terms"
                    meta={`${listingData.backendKeywords.length} characters`}
                    onCopy={() => handleCopyToClipboard(listingData.backendKeywords, "Backend keywords")}
                  />
                  <div className="p-4">
                    <p className="break-words rounded-md bg-secondary px-3 py-2.5 font-mono text-[12px] leading-relaxed text-foreground/85">
                      {listingData.backendKeywords}
                    </p>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      No commas, no repeated words. Keep it under the byte limit
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card">
                  <BlockHeader index="E" title="Seven SEO image file names" />
                  <div className="px-4 pb-2">
                    {listingData.imageUrls.map((url, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 border-b border-border/70 py-2 last:border-0"
                      >
                        <span className="font-mono text-[10px] text-muted-foreground tnum">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="break-all font-mono text-[12px] text-foreground/85">{url}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {listingData.keywordAudit && (
                  <div className="rounded-xl border border-border bg-card">
                    <BlockHeader index="F" title="Keyword coverage audit" />
                    <pre className="overflow-x-auto whitespace-pre-wrap p-4 font-mono text-[12px] leading-relaxed text-foreground/80">
                      {listingData.keywordAudit}
                    </pre>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button onClick={handleDownloadListing} className="flex-1 gap-2">
                    <Download className="h-4 w-4" strokeWidth={1.5} />
                    Download listing
                  </Button>
                  <Button onClick={() => setStep(1)} variant="outline" className="flex-1 gap-2">
                    <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                    New listing
                  </Button>
                </div>
              </div>
            )
          )}
        </div>
    </>
  );
};

export default AmazonListingGenerator;
