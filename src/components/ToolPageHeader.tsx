import { cn } from "@/lib/utils";

interface ToolPageHeaderProps {
  title: string;
  description?: string;
  meta?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Tool pages are a work surface, not a landing page: the title names the job,
 * one quiet line says what comes out, actions sit on the right.
 */
export function ToolPageHeader({ title, description, meta, actions, className }: ToolPageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between", className)}>
      <div className="min-w-0">
        {meta && <p className="font-mono text-[11px] text-muted-foreground">{meta}</p>}
        <h1 className="text-[22px] font-medium leading-tight tracking-[-0.01em] mt-1">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
