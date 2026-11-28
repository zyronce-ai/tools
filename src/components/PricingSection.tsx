import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const plans = [
  {
    name: "Free",
    price: { monthly: "₹0", yearly: "₹0" },
    period: { monthly: "forever", yearly: "forever" },
    blurb: "For a first few listings",
    popular: false,
    discount: null as string | null,
    features: [
      { text: "AI chatbot", included: true },
      { text: "Product keywords, 10 a month", included: true },
      { text: "Basic image tools", included: true },
      { text: "Email support", included: true },
      { text: "Competitor analysis", included: false },
      { text: "Advanced image editing", included: false },
      { text: "Priority support", included: false },
    ],
    cta: "Start free",
    href: "/login",
  },
  {
    name: "Pro",
    price: { monthly: "₹1,499", yearly: "₹14,999" },
    period: { monthly: "a month", yearly: "a year" },
    blurb: "For sellers listing weekly",
    popular: true,
    discount: "Save ₹3,000" as string | null,
    features: [
      { text: "All AI tools unlimited", included: true },
      { text: "Advanced image editing", included: true },
      { text: "Competitor analysis", included: true },
      { text: "Amazon listing generator", included: true },
      { text: "Priority support", included: true },
      { text: "GST invoices and text to speech", included: true },
      { text: "Dedicated manager", included: false },
    ],
    cta: "Subscribe",
    href: "/login",
  },
  {
    name: "Business",
    price: { monthly: "₹3,999", yearly: "₹39,999" },
    period: { monthly: "a month", yearly: "a year" },
    blurb: "For teams and agencies",
    popular: false,
    discount: "Save ₹8,000" as string | null,
    features: [
      { text: "Everything in Pro", included: true },
      { text: "Unlimited requests", included: true },
      { text: "API access", included: true },
      { text: "Five team accounts", included: true },
      { text: "Dedicated manager", included: true },
      { text: "Custom integrations", included: true },
      { text: "SLA guarantee", included: true },
    ],
    cta: "Contact sales",
    href: "/contact",
  },
];

export const allFeatures = [
  "AI ChatBot", "Product Keywords", "Basic Image Tools",
  "Email Support", "Competitor Analysis", "Advanced Image Editing",
  "Priority Support", "GST Invoices & TTS",
  "Amazon Listing Generator", "Dedicated Manager",
  "Unlimited Requests", "API Access",
  "Team Accounts (5)", "Custom Integrations", "SLA Guarantee",
];

export function PricingSection({ showHeader = true, showTable = true }: { showHeader?: boolean; showTable?: boolean }) {
  const [yearly, setYearly] = useState(false);

  return (
    <section className="border-t border-border" id="pricing">
      <div className="mx-auto max-w-[1240px] px-6 py-16 md:py-24">
        {showHeader && (
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="text-[28px] font-medium leading-tight tracking-[-0.01em] text-foreground md:text-[34px]">
                Plans that match how much you list
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                Start free, move up when the monthly limit gets in the way
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-foreground/85">
                Free costs ₹0 forever. Pro is ₹1,499 a month or ₹14,999 a year. Business is ₹3,999 a month or ₹39,999 a year.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex rounded-lg border border-border p-0.5">
                <button
                  onClick={() => setYearly(false)}
                  className={cn(
                    "h-8 rounded-md px-3 text-[13px] transition-colors duration-150",
                    !yearly ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setYearly(true)}
                  className={cn(
                    "h-8 rounded-md px-3 text-[13px] transition-colors duration-150",
                    yearly ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Yearly
                </button>
              </div>
              <span className="font-mono text-xs text-muted-foreground">Save up to 20%</span>
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => {
            const price = yearly ? plan.price.yearly : plan.price.monthly;
            const period = yearly ? plan.period.yearly : plan.period.monthly;
            return (
              <div
                key={plan.name}
                className={cn(
                  "flex flex-col rounded-xl border bg-card",
                  plan.popular ? "border-foreground/25" : "border-border",
                )}
              >
                <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
                  <h3 className="text-sm font-medium text-foreground">{plan.name}</h3>
                  {plan.popular && (
                    <span className="rounded border border-border px-1.5 py-px font-mono text-[10px] text-muted-foreground">
                      Most chosen
                    </span>
                  )}
                  {plan.discount && yearly && (
                    <span className="ml-auto font-mono text-[10px] text-[hsl(152_46%_32%)]">{plan.discount}</span>
                  )}
                </div>

                <div className="px-5 pt-5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-[32px] leading-none text-foreground tnum">{price}</span>
                    <span className="text-[13px] text-muted-foreground">{period}</span>
                  </div>
                  <p className="mt-2 text-[13px] text-muted-foreground">{plan.blurb}</p>
                </div>

                <ul className="flex-1 space-y-2 px-5 py-5">
                  {plan.features.map((f) => (
                    <li key={f.text} className="flex items-start gap-2.5">
                      {f.included ? (
                        <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" strokeWidth={2} />
                      ) : (
                        <span className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-center text-xs leading-none text-muted-foreground/50">
                          –
                        </span>
                      )}
                      <span
                        className={cn(
                          "text-[13px] leading-snug",
                          f.included ? "text-foreground/85" : "text-muted-foreground/70",
                        )}
                      >
                        {f.text}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="px-5 pb-5">
                  <Link to={plan.href}>
                    <Button variant={plan.popular ? "default" : "outline"} className="w-full">
                      {plan.cta}
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {showTable && (
          <div className="mt-16">
            <h3 className="text-sm font-medium text-foreground">Full comparison</h3>
            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/40">
                    <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Feature</th>
                    {plans.map((p) => (
                      <th
                        key={p.name}
                        className={cn(
                          "px-4 py-3 text-center text-xs font-medium",
                          p.popular ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allFeatures.map((feature) => (
                    <tr key={feature} className="border-b border-border/60 last:border-0">
                      <td className="px-5 py-2.5 text-[13px] text-foreground/85">{feature}</td>
                      {plans.map((p) => {
                        const found = p.features.find((f) =>
                          f.text.toLowerCase().startsWith(feature.toLowerCase().slice(0, 4)),
                        );
                        return (
                          <td key={p.name} className="px-4 py-2.5 text-center">
                            {found?.included ? (
                              <Check className="mx-auto h-3.5 w-3.5 text-primary" strokeWidth={2} />
                            ) : (
                              <span className="text-xs text-muted-foreground/50">–</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

