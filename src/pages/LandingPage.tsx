import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Check } from "lucide-react";
import { SEO } from "@/components/SEO";
import { FAQSchema } from "@/components/JsonLd";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ListingPreview } from "@/components/ListingPreview";
import { PricingSection } from "@/components/PricingSection";
import { cn } from "@/lib/utils";

const toolUrlMap: Record<string, string> = {
  "AI Chatbot": "/tools/ai-chatbot",
  "Product Keywords": "/tools/product-keywords",
  "Listing Scorer": "/tools/listing-scorer",
  "Product SEO": "/tools/product-seo",
  "Competitor Analysis": "/tools/competitor-analysis",
  "Banner Maker": "/tools/banner-maker",
  "Logo Maker": "/tools/logo-maker",
  "BG Remover": "/tools/background-remover",
  "AI Model Photoshoot": "/tools/ai-model-photoshoot",
  "Image Upscaler": "/tools/image-upscaler",
  "Image Compressor": "/tools/image-compressor",
  "Image Extractor": "/tools/image-extractor",
  "Image to URL": "/tools/image-to-url",
  "GST Invoice": "/tools/gst-invoice",
  "Pricing Calculator": "/tools/pricing-calculator",
  "Barcode Generator": "/tools/barcode-generator",
  "Label Cropper": "/tools/label-cropper",
  "Amazon Listing Generator": "/tools/amazon-listing-generator",
  "Fake Review Detector": "/tools/fake-review-detector",
  "Text to Speech": "/tools/text-to-speech",
  "Startup Guide": "/tools/startup-guide",
};

const categories = [
  {
    name: "Text and content",
    tools: [
      { name: "AI Chatbot", desc: "Ask about listings, GST and pricing in plain language" },
      { name: "Product Keywords", desc: "Search terms ranked by monthly volume" },
      { name: "Listing Scorer", desc: "Scores a live listing and lists what to fix" },
      { name: "Product SEO", desc: "Title and bullet rewrites for search" },
      { name: "Competitor Analysis", desc: "Compares your listing against a rival" },
    ],
  },
  {
    name: "Images",
    tools: [
      { name: "Banner Maker", desc: "Marketplace banners at the right sizes" },
      { name: "Logo Maker", desc: "Wordmark and mark files for your store" },
      { name: "AI Model Photoshoot", desc: "Your product on an AI model, no shoot needed" },
      { name: "BG Remover", desc: "Clean white backgrounds for catalogue shots" },
      { name: "Image Upscaler", desc: "Sharpens photos to the platform minimum" },
      { name: "Image Extractor", desc: "Pulls product photos from a listing URL" },
      { name: "Image Compressor", desc: "Shrinks files without visible loss" },
    ],
  },
  {
    name: "Finance",
    tools: [
      { name: "Pricing Calculator", desc: "Landed cost, fees and margin per unit" },
      { name: "GST Invoice", desc: "Tax invoices with HSN codes, ready to print" },
      { name: "Barcode Generator", desc: "EAN and QR codes for retail labels" },
    ],
  },
  {
    name: "Research",
    tools: [
      { name: "Fake Review Detector", desc: "Flags review patterns worth a second look" },
      { name: "Text to Speech", desc: "Voiceover tracks for product videos" },
      { name: "Startup Guide", desc: "Step by step from first SKU to first sale" },
    ],
  },
];

const steps = [
  { n: "01", title: "Sign in with Google", desc: "Free account, no card, one click" },
  { n: "02", title: "Pick a tool", desc: "25 tools grouped by listings, images, finance and research" },
  { n: "03", title: "Take the output", desc: "Copy keywords, download images, print the invoice" },
];

const facts = [
  { value: "25", label: "Tools on one account" },
  { value: "6", label: "Marketplaces supported" },
  { value: "IN", label: "GST and HSN built in" },
];

const savings = [
  {
    title: "Keywords in the platform's own format",
    desc: "Flipkart bulk upload gets double colons, single listings get commas, Amazon gets search terms under the byte limit",
  },
  {
    title: "Listing fixes you can act on the same hour",
    desc: "The scorer returns the title, bullets and image problems in order, each with what to change",
  },
  {
    title: "Invoices that pass a GST check",
    desc: "HSN codes, CGST and SGST split, and a print layout your buyer can file",
  },
  {
    title: "Product details typed once",
    desc: "Name, fabric and platform carry across keyword, SEO and listing tools on the same account",
  },
];

const faqs = [
  {
    q: "What is NayraTools",
    a: "NayraTools is a set of 25 working tools for ecommerce sellers: keyword research, listing scoring, image editing, GST invoices, pricing and competitor checks. Each tool does one job and gives you an output you can use.",
  },
  {
    q: "Is there a free plan",
    a: "Yes. Free gives 50 credits every month for the AI tools, and browser tools like Background Remover, Image Upscaler, GST Invoice and Barcode are unlimited. Pro (₹399 for 30 days, 800 credits) and Business (₹999 for 30 days, 2,200 credits) add more credits and unlock Product SEO, Competitor Analysis and Fake Review Detector.",
  },
  {
    q: "Which marketplaces are supported",
    a: "Amazon India, Flipkart, Meesho, Myntra, JioMart and Shopify. Keyword output follows the format each marketplace expects, including Flipkart bulk upload.",
  },
  {
    q: "Can I work in Hindi",
    a: "Yes. The AI chatbot answers in Hindi, English and Hinglish, and the listing tools accept product details in either language.",
  },
  {
    q: "How is this different from a general chatbot",
    a: "The tools are built around marketplace tasks: keyword volumes, listing scores, GST invoices with HSN codes and pricing that accounts for platform fees. A general chatbot answers questions, these produce files and figures you can use.",
  },
  {
    q: "Does the plan renew automatically",
    a: "No. You pay once with UPI, card or netbanking for 1, 3 or 12 months. Nothing is charged again unless you buy again. When the plan ends you move back to Free and your saved content stays in your account.",
  },
];


const LandingPage = () => {
  const { user } = useAuth();
  const ctaLink = user ? "/chat" : "/login";
  const ctaText = user ? "Open dashboard" : "Start free";
  const [activeCategory, setActiveCategory] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Ecommerce tools for Indian sellers"
        description="Keyword research, listing scoring, image tools and GST invoices for Amazon, Flipkart and Meesho sellers. 25 tools on one free account."
        path="/"
      />
      <FAQSchema questions={faqs.map((f) => ({ question: f.q, answer: f.a }))} />

      <SiteHeader />

      <main>
        {/* Hero: asymmetric split, text left, a real listing draft right */}
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-6 py-16 md:grid-cols-2 md:gap-16 md:py-24 lg:gap-20">
            <div>
              <p className="font-mono text-xs text-muted-foreground">25 tools · Amazon · Flipkart · Meesho</p>
              <h1 className="mt-5 text-[38px] font-medium leading-[1.06] tracking-[-0.02em] text-foreground sm:text-[46px] lg:text-[56px]">
                The working bench for your marketplace listings
              </h1>
              <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-muted-foreground">
                Research keywords, score a listing, clean up product photos and print a GST invoice without
                opening five different sites. Built for sellers who ship every day
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={ctaLink}>
                  <Button size="lg" className="gap-2">
                    {ctaText}
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Button>
                </Link>
                <Link
                  to="/pricing"
                  className="flex h-11 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
                >
                  See what it costs
                </Link>
              </div>

              <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="font-mono text-xl text-foreground tnum">{fact.value}</dt>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">{fact.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="md:pl-2">
              <ListingPreview />
            </div>
          </div>
        </section>


        {/* Tools */}
        <section id="tools" className="border-b border-border">
          <div className="mx-auto max-w-[1240px] px-6 py-16 md:py-24">
            <div className="max-w-2xl">
              <h2 className="text-[28px] font-medium leading-tight tracking-[-0.01em] text-foreground md:text-[34px]">
                Every tool in one account
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                Grouped by the job you are doing, not by how the AI works
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-foreground/80">
                Supports Amazon India, Flipkart, Meesho, Myntra, JioMart and Shopify.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-1.5 border-b border-border pb-3">
              {categories.map((cat, i) => (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(i)}
                  className={cn(
                    "h-8 rounded-md px-3 text-[13px] transition-colors duration-150",
                    activeCategory === i
                      ? "bg-foreground font-medium text-background"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="mt-2 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {categories[activeCategory].tools.map((tool) => (
                <Link
                  key={tool.name}
                  to={
                    toolUrlMap[tool.name] ||
                    `/${tool.name.toLowerCase().replace(/[&\s]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "")}`
                  }
                  className="group flex items-start justify-between gap-4 border-b border-border/70 py-4 transition-colors duration-150 hover:border-foreground/30"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{tool.name}</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{tool.desc}</p>
                  </div>
                  <ArrowRight
                    className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/50 transition-colors duration-150 group-hover:text-primary"
                    strokeWidth={1.5}
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-[1240px] px-6 py-16 md:py-24">
            <div className="grid gap-10 md:grid-cols-[0.9fr_1.4fr] md:gap-16">
              <div>
                <h2 className="text-[28px] font-medium leading-tight tracking-[-0.01em] text-foreground md:text-[34px]">
                  Three steps, then you are selling
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  No setup, no spreadsheets to import
                </p>
              </div>
              <ol className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
                {steps.map((step) => (
                  <li key={step.n} className="bg-card p-5">
                    <span className="font-mono text-xs text-primary tnum">{step.n}</span>
                    <h3 className="mt-3 text-sm font-medium text-foreground">{step.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{step.desc}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>


        {/* What it saves */}
        <section className="border-b border-border">
          <div className="mx-auto max-w-[1240px] px-6 py-16 md:py-24">
            <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-16">
              <div>
                <h2 className="text-[28px] font-medium leading-tight tracking-[-0.01em] text-foreground md:text-[34px]">
                  One account instead of a stack of subscriptions
                </h2>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
                  Each tool replaces a separate site sellers usually pay for, and they share the same product
                  details so nothing is typed twice
                </p>
              </div>

              <ul className="divide-y divide-border border-y border-border">
                {savings.map((item) => (
                  <li key={item.title} className="flex items-start gap-3 py-4">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" strokeWidth={1.75} />
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <PricingSection />

        {/* FAQ */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1240px] px-6 py-16 md:py-24">
            <div className="grid gap-10 md:grid-cols-[0.8fr_1.6fr] md:gap-16">
              <div>
                <h2 className="text-[28px] font-medium leading-tight tracking-[-0.01em] text-foreground md:text-[34px]">
                  Questions sellers ask
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  Still unsure? Write to us from the contact page
                </p>
              </div>

              <div className="border-t border-border">
                {faqs.map((faq, i) => (
                  <div key={faq.q} className="border-b border-border">
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left"
                      aria-expanded={openFaq === i}
                    >
                      <span className="text-sm font-medium text-foreground">{faq.q}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200",
                          openFaq === i && "rotate-180",
                        )}
                        strokeWidth={1.5}
                      />
                    </button>
                    {openFaq === i && (
                      <p className="pb-4 pr-8 text-[13px] leading-relaxed text-muted-foreground">{faq.a}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Close */}
        <section className="border-t border-border bg-foreground">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-6 py-14 md:flex-row md:items-center md:justify-between md:py-16">
            <div>
              <h2 className="max-w-lg text-[26px] font-medium leading-tight tracking-[-0.01em] text-background md:text-[32px]">
                Start with the free plan and keep the files
              </h2>
              <p className="mt-2 text-sm text-background/60">
                No card, no trial timer. Paid plans add credits and unlock the Pro tools
              </p>
            </div>
            <Link to={ctaLink} className="flex-shrink-0">
              <Button size="lg" className="gap-2 bg-background text-foreground hover:bg-background/90">
                {ctaText}
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};

export default LandingPage;
