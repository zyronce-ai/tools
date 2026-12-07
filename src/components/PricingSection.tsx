import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { useToast } from "@/hooks/use-toast";
import { startCheckout } from "@/lib/checkout";
import { ACTIONS, DURATIONS, NO_CREDIT_TOOLS, PLANS, formatINR, priceFor, type PaidPlanId, type PlanId } from "@/lib/plans";

const ORDER: PlanId[] = ["free", "pro", "business"];

/** What each plan's credits buy, shown on the cards. */
const examples = (credits: number) => [
  `${Math.floor(credits / ACTIONS["ai-model-photoshoot"].credits)} AI photos, banners or logos`,
  `or ${Math.floor(credits / ACTIONS["generate-amazon-listing"].credits)} Amazon listings`,
  `or ${credits} chatbot messages`,
];

const FEATURES: { label: string; free: boolean | string; pro: boolean | string; business: boolean | string }[] = [
  { label: "Credits", free: `${PLANS.free.credits} / month`, pro: `${PLANS.pro.credits} / 30 days`, business: `${PLANS.business.credits} / 30 days` },
  { label: "AI Chatbot, Keywords, Listing Generator, Listing Scorer, Startup Guide", free: true, pro: true, business: true },
  { label: "AI Model Photoshoot, Banner Maker, Logo Maker", free: true, pro: true, business: true },
  { label: "Text to Speech, Image Extractor", free: true, pro: true, business: true },
  { label: "Product SEO, Competitor Analysis, Fake Review Detector", free: false, pro: true, business: true },
  { label: `${NO_CREDIT_TOOLS.slice(0, 4).join(", ")} and more`, free: "Unlimited", pro: "Unlimited", business: "Unlimited" },
];

type Props = { showHeader?: boolean; showTable?: boolean; compact?: boolean; onDone?: () => void };

export function PricingSection({ showHeader = true, showTable = true, compact = false, onDone }: Props) {
  const [months, setMonths] = useState(1);
  const [busy, setBusy] = useState<PaidPlanId | null>(null);
  const { user } = useAuth();
  const { account, refresh } = usePlan();
  const { toast } = useToast();
  const navigate = useNavigate();
  const current: PlanId = account?.plan ?? "free";

  const buy = async (plan: PaidPlanId) => {
    if (!user) { navigate(`/login?next=${encodeURIComponent("/pricing")}`); return; }
    setBusy(plan);
    try {
      const r = await startCheckout(plan, months, { name: user.displayName, email: user.email });
      if (r.status === "paid") {
        await refresh();
        toast({
          title: `${PLANS[plan].name} plan is active`,
          description: r.periodEnd ? `Valid till ${new Date(r.periodEnd).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}.` : undefined,
        });
        onDone?.();
      }
    } catch (e) {
      toast({ title: "Payment not completed", description: e instanceof Error ? e.message : "Please try again.", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const cta = (id: PlanId) => {
    if (id === "free") {
      if (!user) return { label: "Start free", onClick: () => navigate("/login"), disabled: false };
      return { label: current === "free" ? "Current plan" : "Included", onClick: () => {}, disabled: true };
    }
    const paid = id as PaidPlanId;
    if (current === id) return { label: `Extend ${months} month${months > 1 ? "s" : ""}`, onClick: () => buy(paid), disabled: false };
    if (current === "business" && id === "pro") return { label: "Switch to Pro", onClick: () => buy(paid), disabled: false };
    return { label: `Get ${PLANS[id].name}`, onClick: () => buy(paid), disabled: false };
  };

  return (
    <section className={cn(!compact && "border-t border-border")} id="pricing">
      <div className={cn("mx-auto max-w-[1240px]", compact ? "" : "px-6 py-16 md:py-24")}>
        {showHeader && (
          <div className="max-w-2xl">
            <h2 className="text-[28px] font-medium leading-tight tracking-[-0.01em] text-foreground md:text-[34px]">
              Simple plans, paid in credits
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Every AI tool uses credits. Browser tools like Background Remover, Upscaler, Compressor and GST Invoice are free and unlimited on every plan.
              Plans are one-time payments. Nothing renews automatically.
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-foreground/85">
              Free is ₹0 with {PLANS.free.credits} credits a month. Pro is {formatINR(PLANS.pro.monthlyPaise)} for 30 days with {PLANS.pro.credits} credits.
              Business is {formatINR(PLANS.business.monthlyPaise)} for 30 days with {PLANS.business.credits.toLocaleString("en-IN")} credits.
            </p>
          </div>
        )}

        {user && account && (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border bg-card px-4 py-3 text-[13px]">
            <span>Your plan: <b className="text-foreground">{PLANS[account.plan].name}</b></span>
            {account.periodEnd && <span className="text-muted-foreground">valid till {new Date(account.periodEnd).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>}
            <span className="text-muted-foreground">{account.credits.remaining} of {account.credits.limit} credits left, resets {new Date(account.credits.resetsAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
          </div>
        )}

        <div className={cn("flex flex-wrap items-center gap-3", compact ? "mb-4" : "mt-8")}>
          <div className="flex rounded-lg border border-border p-0.5">
            {DURATIONS.map((d) => (
              <button
                key={d.months}
                onClick={() => setMonths(d.months)}
                className={cn(
                  "h-8 rounded-md px-3 text-[13px] transition-colors duration-150",
                  months === d.months ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {d.label}{d.discountPct ? ` · ${d.discountPct}% off` : ""}
              </button>
            ))}
          </div>
        </div>

        <div className={cn("grid gap-4 md:grid-cols-3", !compact && "mt-6")}>
          {ORDER.map((id) => {
            const p = PLANS[id];
            const price = id === "free" ? null : priceFor(id as PaidPlanId, months);
            const action = cta(id);
            const popular = id === "pro";
            return (
              <div key={id} className={cn("flex flex-col rounded-xl border bg-card", popular ? "border-foreground/25" : "border-border", current === id && user && "ring-2 ring-primary/40")}>
                <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
                  <h3 className="text-sm font-medium text-foreground">{p.name}</h3>
                  {popular && <span className="rounded border border-border px-1.5 py-px font-mono text-[10px] text-muted-foreground">Most chosen</span>}
                  {price && price.discountPaise > 0 && (
                    <span className="ml-auto font-mono text-[10px] text-[hsl(152_46%_32%)]">Save {formatINR(price.discountPaise)}</span>
                  )}
                </div>

                <div className="px-5 pt-5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-[32px] leading-none text-foreground tnum">{price ? formatINR(price.totalPaise) : "₹0"}</span>
                    <span className="text-[13px] text-muted-foreground">{price ? `for ${months * 30} days` : "forever"}</span>
                  </div>
                  {price && months > 1 && (
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                      {formatINR(Math.floor(price.totalPaise / months / 100) * 100)} a month · <s>{formatINR(price.basePaise)}</s>
                    </p>
                  )}
                  <p className="mt-2 text-[13px] font-medium text-foreground/85">{p.tagline}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{p.description}</p>
                </div>

                <ul className="flex-1 space-y-2 px-5 py-5">
                  <li className="flex items-start gap-2.5 text-[13px] font-medium text-foreground">
                    <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" strokeWidth={2} />
                    {p.credits.toLocaleString("en-IN")} credits {id === "free" ? "every month" : "every 30 days"}
                  </li>
                  {examples(p.credits).map((t) => (
                    <li key={t} className="pl-6 text-[12px] leading-snug text-muted-foreground">{t}</li>
                  ))}
                  <li className="flex items-start gap-2.5 text-[13px] text-foreground/85">
                    {p.proTools ? <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" strokeWidth={2} /> : <X className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/50" strokeWidth={2} />}
                    <span className={cn(!p.proTools && "text-muted-foreground/70")}>Product SEO, Competitor Analysis, Fake Review Detector</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-[13px] text-foreground/85">
                    <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" strokeWidth={2} />
                    Unlimited browser tools
                  </li>
                </ul>

                <div className="px-5 pb-5">
                  <Button variant={popular ? "default" : "outline"} className="w-full" disabled={action.disabled || busy !== null} onClick={action.onClick}>
                    {busy === id && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {action.label}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-[12px] text-muted-foreground">
          Payments by Razorpay: UPI, cards, netbanking and wallets. Prices are the final amount you pay. Switching plans converts your unused days into days on the new plan.
          Unused credits do not carry over to the next cycle.
        </p>

        {showTable && (
          <div className="mt-14 grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium text-foreground">Credits per use</h3>
              <div className="mt-4 overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm">
                  <tbody>
                    {Object.values(ACTIONS).filter((a) => a.credits > 0 && a.label !== ACTIONS["bg-remover"].label && a.label !== ACTIONS["generate-content"].label).map((a) => (
                      <tr key={a.label} className="border-b border-border/60 last:border-0">
                        <td className="px-4 py-2 text-[13px] text-foreground/85">{a.label}{a.proOnly ? " (Pro, Business)" : ""}</td>
                        <td className="px-4 py-2 text-right font-mono text-[13px] text-foreground">{a.credits}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="px-4 py-2 text-[13px] text-foreground/85">{NO_CREDIT_TOOLS.join(", ")}</td>
                      <td className="px-4 py-2 text-right font-mono text-[13px] text-foreground">0</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[12px] text-muted-foreground">If a tool fails, the credits are returned automatically.</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-foreground">Compare plans</h3>
              <div className="mt-4 overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[480px] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-secondary/40">
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Feature</th>
                      {ORDER.map((id) => <th key={id} className="px-3 py-3 text-center text-xs font-medium text-muted-foreground">{PLANS[id].name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {FEATURES.map((f) => (
                      <tr key={f.label} className="border-b border-border/60 last:border-0">
                        <td className="px-4 py-2.5 text-[13px] text-foreground/85">{f.label}</td>
                        {ORDER.map((id) => {
                          const v = f[id];
                          return (
                            <td key={id} className="px-3 py-2.5 text-center text-[12px]">
                              {v === true ? <Check className="mx-auto h-3.5 w-3.5 text-primary" strokeWidth={2} /> : v === false ? <span className="text-muted-foreground/50">—</span> : v}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
