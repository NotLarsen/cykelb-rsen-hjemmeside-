import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Empty states always offer a way forward. A dead end with "ingen resultater"
 * and nothing else is the fastest way to lose a session.
 */
export function EmptyState({
  title,
  description,
  action,
  secondaryAction,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl border border-dashed border-line-strong",
        "bg-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      {icon && (
        <span className="mb-4 flex size-12 items-center justify-center rounded-lg bg-surface-sunken text-ink-muted">
          {icon}
        </span>
      )}
      <h3 className="text-h3">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-body text-ink-muted">{description}</p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
