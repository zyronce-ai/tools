import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { plans } from "@/components/PricingSection";
import { cn } from "@/lib/utils";

interface PricingModalProps {
  open: boolean;
  onClose: () => void;
}

export function PricingModal({ open, onClose }: PricingModalProps) {
  const [yearly, setYearly] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-foreground/50 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Plans"
            className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-border bg-card shadow-panel"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-card px-5 py-3.5">
              <div>
                <h2 className="text-sm font-medium text-foreground">Upgrade your plan</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Limits change, the tools stay the same</p>
              </div>
              <button
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex rounded-lg border border-border p-0.5">
                  <button
                    onClick={() => setYearly(false)}
                    className={cn(
                      "h-7 rounded-md px-2.5 text-xs transition-colors duration-150",
                      !yearly ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setYearly(true)}
                    className={cn(
                      "h-7 rounded-md px-2.5 text-xs transition-colors duration-150",
                      yearly ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    Yearly
                  </button>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">Save up to 20%</span>
              </div>


              <div className="grid gap-3 md:grid-cols-3">
                {plans.map((plan) => {
                  const price = yearly ? plan.price.yearly : plan.price.monthly;
                  const period = yearly ? plan.period.yearly : plan.period.monthly;
                  return (
                    <div
                      key={plan.name}
                      className={cn(
                        "flex flex-col rounded-lg border",
                        plan.popular ? "border-foreground/25 bg-secondary/30" : "border-border",
                      )}
                    >
                      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
                        <h3 className="text-[13px] font-medium text-foreground">{plan.name}</h3>
                        {plan.popular && (
                          <span className="ml-auto font-mono text-[10px] text-muted-foreground">Most chosen</span>
                        )}
                      </div>
                      <div className="px-4 pt-4">
                        <div className="flex items-baseline gap-1">
                          <span className="font-mono text-2xl leading-none text-foreground tnum">{price}</span>
                          <span className="text-[11px] text-muted-foreground">{period}</span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-muted-foreground">{plan.blurb}</p>
                      </div>
                      <ul className="flex-1 space-y-1.5 px-4 py-4">
                        {plan.features.map((f) => (
                          <li key={f.text} className="flex items-start gap-2">
                            {f.included ? (
                              <Check className="mt-0.5 h-3 w-3 flex-shrink-0 text-primary" strokeWidth={2} />
                            ) : (
                              <span className="mt-0.5 h-3 w-3 flex-shrink-0 text-center text-[10px] leading-none text-muted-foreground/50">
                                –
                              </span>
                            )}
                            <span
                              className={cn(
                                "text-[11px] leading-snug",
                                f.included ? "text-foreground/80" : "text-muted-foreground/70",
                              )}
                            >
                              {f.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="px-4 pb-4">
                        <Link to={plan.href} onClick={onClose}>
                          <Button variant={plan.popular ? "default" : "outline"} size="sm" className="w-full">
                            {plan.cta}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
