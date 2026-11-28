import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

interface ToolLoadingOverlayProps {
  message?: string;
}

export default function ToolLoadingOverlay({ message = "Working on it" }: ToolLoadingOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="mx-4 flex max-w-sm flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-panel"
      >
        <div className="flex items-center gap-3">
          <Loader2 className="h-4 w-4 animate-spin text-primary" strokeWidth={1.75} />
          <h3 className="text-sm font-medium text-foreground">Running the tool</h3>
        </div>
        <p className="text-[13px] leading-relaxed text-muted-foreground">{message}</p>
        <div className="barcode h-3 w-full text-primary/25" aria-hidden />
      </motion.div>
    </motion.div>
  );
}
