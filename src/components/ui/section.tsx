import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("page-container", className)}>{children}</div>;
}

/**
 * Consistent section rhythm. `tone` picks the background band — alternating
 * canvas and surface is what gives the homepage its structure without borders
 * everywhere.
 */
export function Section({
  children,
  className,
  tone = "canvas",
  id,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  tone?: "canvas" | "surface" | "sunken" | "inverse";
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "py-(--spacing-section)",
        {
          canvas: "bg-canvas",
          surface: "bg-surface",
          sunken: "bg-surface-sunken",
          inverse: "bg-surface-inverse text-ink-inverse",
        }[tone],
        className,
      )}
    >
      {children}
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  id,
  className,
  align = "between",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  id?: string;
  className?: string;
  align?: "between" | "center";
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 sm:mb-10",
        align === "between"
          ? "sm:flex-row sm:items-end sm:justify-between"
          : "items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className="mb-2.5 text-label uppercase text-ink-subtle">{eyebrow}</p>
        )}
        <h2 id={id} className="text-h2">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-body-lg text-ink-muted">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
