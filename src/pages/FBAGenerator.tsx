import { useState } from "react";
import { SEO } from "@/components/SEO";
import { ToolPageHeader } from "@/components/ToolPageHeader";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink } from "lucide-react";

const TOOL_URL = "/fba-generator/index.html";

/**
 * The label generator is a self-contained print tool: its own CSS sets a
 * 3.95in x 2in @page rule and hides everything except the print batch. It runs
 * in an iframe so those document-level rules and its :root variables stay
 * sealed off from the app, and so its Print / Save PDF button keeps working
 * against the right document.
 */
const FBAGenerator = () => {
  const [loaded, setLoaded] = useState(false);

  return (
    <main>
      <SEO
        title="FBA Generator"
        description="Print-ready ethnic set product labels at 3.95 x 1.98 in with Code 128 barcodes. Fill the mandatory details and print at exact physical size."
        path="/fba-generator"
      />

      <div className="mx-auto w-full max-w-[1440px]">
        <ToolPageHeader
          meta="Labels · Print ready"
          title="FBA Generator"
          description="Product labels at 3.95 × 1.98 in with a Code 128 barcode, MRP, net quantity and manufacturer details. Everything runs in the browser and prints at exact size"
          actions={
            <a
              href={TOOL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-[12px] text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              Open full screen
            </a>
          }
        />

        <div className="relative mt-5 overflow-hidden rounded-xl border border-border bg-card">
          {!loaded && (
            <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-card">
              <Loader2 className="h-4 w-4 animate-spin text-primary" strokeWidth={1.75} />
              <span className="text-[13px] text-muted-foreground">Loading the label generator</span>
            </div>
          )}

          <iframe
            src={TOOL_URL}
            title="FBA Generator label tool"
            onLoad={() => setLoaded(true)}
            className="block h-[calc(100vh-15rem)] min-h-[760px] w-full border-0 bg-white"
          />
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          For exact output: select 3.95 × 2 in printer media, choose 100% scale, use no margins and
          turn off browser headers and footers. Label data stays in your browser; nothing is sent to a
          server
        </p>

        <div className="mt-4">
          <Button variant="outline" size="sm" asChild>
            <a href={TOOL_URL} target="_blank" rel="noopener noreferrer" className="gap-1.5">
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              Open in a new tab
            </a>
          </Button>
        </div>
      </div>
    </main>
  );
};

export default FBAGenerator;
