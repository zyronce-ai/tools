import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * The mark is the product's own material: a barcode block, flat, one solid color.
 * No gradient tile, no sparkle, no glow.
 */
export function BrandMark({ className, size = "md" }: { className?: string; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  return (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center rounded-md bg-primary text-primary-foreground",
        box,
        className,
      )}
    >
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden>
        <g fill="currentColor">
          <rect x="1" y="3" width="1.5" height="14" rx="0.4" />
          <rect x="4" y="3" width="1" height="14" rx="0.4" />
          <rect x="6.5" y="3" width="2" height="14" rx="0.4" />
          <rect x="10" y="3" width="1" height="14" rx="0.4" />
          <rect x="12.5" y="3" width="1.5" height="14" rx="0.4" />
          <rect x="15.5" y="3" width="1" height="14" rx="0.4" />
          <rect x="18" y="3" width="1" height="14" rx="0.4" />
        </g>
      </svg>
    </span>
  );
}

export function BrandLogo({
  className,
  to = "/",
  size = "md",
  showName = true,
}: {
  className?: string;
  to?: string;
  size?: "sm" | "md";
  showName?: boolean;
}) {
  return (
    <Link to={to} className={cn("flex items-center gap-2.5", className)}>
      <BrandMark size={size} />
      {showName && (
        <span className="font-heading text-[17px] font-semibold tracking-tight text-foreground">
          NayraTools
        </span>
      )}
    </Link>
  );
}
