import { Suspense, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";
import { UserProfileDropdown } from "@/components/UserProfileDropdown";
import { Search, Crown, Menu, Sun, Moon } from "lucide-react";
import { PricingModal } from "@/components/PricingModal";
import type { UpgradeDetail } from "@/lib/edge";
import { BreadcrumbSchema } from "@/components/JsonLd";
import { useTheme } from "@/components/ThemeProvider";
import { BrandMark } from "@/components/BrandMark";

const breadcrumbNames: Record<string, string> = {
  "chat": "AI Chat",
  "history": "Content History",
  "images": "Image Extractor",
  "keywords": "Keyword Research",
  "pricing-calculator": "Pricing Calculator",
  "competitor": "Competitor Analysis",
  "banner": "Banner Maker",
  "amazon-listing-generator": "Amazon Listing Generator",
  "invoice": "GST Invoice",
  "bg-remover": "Background Remover",
  "listing-scorer": "Listing Scorer",
  "image-upscaler": "Image Upscaler",
  "text-to-speech": "Text to Speech",
  "image-to-url": "Image to URL",
  "logo-maker": "Logo Maker",
  "ai-model-photoshoot": "AI Model Photoshoot",
  "fake-review-detector": "Fake Review Detector",
  "product-seo": "Product SEO",
  "startup-guide": "Startup Guide",

  "barcode-generator": "Barcode Generator",
  "image-compressor": "Image Compressor",
  "label-cropper": "Label Cropper",
  "fba-generator": "FBA Generator",
  "profile": "Profile",
};

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [pricingReason, setPricingReason] = useState<string | null>(null);

  // Any tool that runs out of credits or needs Pro opens the plans popup.
  useEffect(() => {
    const onUpgrade = (e: Event) => {
      const d = (e as CustomEvent<UpgradeDetail>).detail;
      setPricingReason(d?.message || null);
      setPricingOpen(true);
    };
    window.addEventListener("nayra:upgrade", onUpgrade);
    return () => window.removeEventListener("nayra:upgrade", onUpgrade);
  }, []);
  const { theme, toggleTheme } = useTheme();
  const pathSegments = location.pathname.split("/").filter(Boolean);
  const firstSegment = pathSegments[0] || "";
  const breadcrumbItems = [{ name: "Home", path: "/" }];
  if (firstSegment && breadcrumbNames[firstSegment]) {
    breadcrumbItems.push({ name: breadcrumbNames[firstSegment], path: `/${firstSegment}` });
  }

  // Tool change par mobile sidebar band kar do, par layout khud remount na ho
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <>
    <BreadcrumbSchema items={breadcrumbItems} />
      <div className={`${theme === "dark" ? "dashboard-dark dark" : ""} flex min-h-screen bg-background text-foreground`}>
      <div className="sticky top-0 hidden h-screen flex-shrink-0 md:flex">
        <AppSidebar />
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px]" onClick={() => setSidebarOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[248px] animate-fade-rise border-r border-border bg-sidebar">
            <AppSidebar forceExpanded />
          </div>
        </div>
      )}

      <div className="flex min-w-0 max-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 flex-shrink-0 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md md:px-6">
          <button
            className="-ml-1.5 flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground md:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          </button>

          <div className="hidden items-center gap-2.5 md:flex">
            <BrandMark size="sm" />
            <span className="font-heading text-sm font-semibold tracking-tight text-foreground">NayraTools</span>
          </div>

          <div className="relative mx-auto hidden max-w-md flex-1 items-center sm:flex">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Search tools"
              className="h-9 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm text-foreground transition-colors duration-150 placeholder:text-muted-foreground/70 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/25"
            />
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={(e) => toggleTheme(e)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
              title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon className="h-4 w-4" strokeWidth={1.5} /> : <Sun className="h-4 w-4" strokeWidth={1.5} />}
            </button>
            <button
              onClick={() => setPricingOpen(true)}
              className="hidden h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 sm:flex"
            >
              <Crown className="h-3.5 w-3.5" strokeWidth={1.5} />
              Upgrade
            </button>
            <UserProfileDropdown />
          </div>
        </header>

        <main className="flex-1 overflow-auto px-4 py-6 md:px-6 md:py-8">
          <div className="mx-auto w-full max-w-[1440px]">
            <Suspense
              fallback={
                <div className="flex min-h-[40vh] items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              }
            >
              {children}
            </Suspense>
          </div>
        </main>
      </div>
      <PricingModal open={pricingOpen} reason={pricingReason} onClose={() => { setPricingOpen(false); setPricingReason(null); }} />
    </div>

    </>
  );
}
