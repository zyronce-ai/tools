import { useEffect } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PricingSection } from "@/components/PricingSection";

interface PricingModalProps {
  open: boolean;
  onClose: () => void;
  /** Why the modal opened, e.g. "Not enough credits". */
  reason?: string | null;
}

export function PricingModal({ open, onClose, reason }: PricingModalProps) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-foreground/50 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog" aria-modal="true" aria-label="Plans"
            className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-border bg-background shadow-panel"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-border bg-background px-5 py-3.5">
              <div>
                <h2 className="text-sm font-medium text-foreground">{reason ? "Upgrade to continue" : "Plans"}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{reason || "Pay once with UPI or card. Nothing renews automatically."}</p>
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
              <PricingSection compact showHeader={false} showTable={false} onDone={onClose} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
