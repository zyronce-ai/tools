import { ArrowUpRight } from "lucide-react";

const keywords = [
  { term: "banarasi silk saree", searches: "74,200", share: 100, lead: true },
  { term: "silk saree for wedding", searches: "41,900", share: 56 },
  { term: "maroon banarasi saree", searches: "18,400", share: 25 },
  { term: "soft silk saree combo", searches: "9,750", share: 13 },
];

/**
 * The moment: a real listing draft with a keyword table, so the page shows
 * what the tools produce instead of describing it.
 */
export function ListingPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-float">
      <div className="flex h-11 items-center gap-2 border-b border-border px-4">
        <span className="text-[13px] font-medium text-foreground">Listing draft</span>
        <span className="rounded border border-border px-1.5 py-px font-mono text-[10px] text-muted-foreground">
          NS-4417
        </span>
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-[hsl(152_46%_38%)]" />
          saved
        </span>
      </div>

      <div className="flex items-start gap-3.5 border-b border-border p-4">
        <div
          aria-hidden
          className="h-14 w-14 flex-shrink-0 rounded-md border border-border"
          style={{
            background:
              "linear-gradient(150deg, #6d2433 0%, #4d1826 46%, #7d2c3c 62%, #3d1220 100%)",
          }}
        />
        <div className="min-w-0">
          <p className="text-[13px] font-medium leading-snug text-foreground">
            Banarasi silk saree, deep maroon, zari border
          </p>
          <p className="mt-1 font-mono text-[11px] text-muted-foreground">Amazon India · Apparel</p>
        </div>
      </div>

      <div className="border-b border-border p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">Listing score</span>
          <span className="font-mono text-xs text-muted-foreground tnum">82 / 100</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary" style={{ width: "82%" }} />
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between pb-2">
          <span className="text-xs text-muted-foreground">Keyword</span>
          <span className="font-mono text-[10px] text-muted-foreground">Searches / month</span>
        </div>
        <ul className="space-y-1">
          {keywords.map((row) => (
            <li key={row.term} className="grid grid-cols-[1fr_auto] items-center gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs text-foreground">{row.term}</p>
                <div className="mt-1 h-[3px] w-full rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${row.lead ? "bg-primary" : "bg-foreground/25"}`}
                    style={{ width: `${row.share}%` }}
                  />
                </div>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground tnum">{row.searches}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between border-t border-border bg-secondary/40 px-4 py-2.5">
        <span className="font-mono text-[10px] text-muted-foreground">4 of 32 keywords shown</span>
        <span className="flex items-center gap-1 text-[11px] font-medium text-primary">
          Open tool
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
        </span>
      </div>
    </div>
  );
}
