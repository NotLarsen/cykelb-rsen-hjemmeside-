import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "outline" | "brand" | "accent" | "inverse" | "positive";

/**
 * Badges are mostly neutral by design. Colouring every attribute is what makes
 * classified listings look cheap — colour is reserved for the two signals that
 * change a decision: a dealer's warranty and a reduced price.
 */
export function Badge({
  children,
  tone = "neutral",
  icon,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-xs px-2 py-1 text-label uppercase",
        {
          neutral: "bg-surface-sunken text-ink-muted",
          outline: "border border-line-strong bg-surface/70 text-ink-muted",
          brand: "bg-brand-tint text-brand",
          accent: "bg-accent-tint text-accent",
          positive: "bg-positive-tint text-positive",
          inverse: "bg-surface-inverse/85 text-ink-inverse backdrop-blur-[2px]",
        }[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
