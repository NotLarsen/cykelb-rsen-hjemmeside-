import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Wordmark. The mark is two wheels and a frame drawn on the same grid as the
 * icon set, so it sits correctly next to the navigation at 24px.
 */
export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-xs text-ink",
        "transition-opacity hover:opacity-80",
        className,
      )}
      aria-label="Cykelbørsen — forside"
    >
      <svg
        width="30"
        height="24"
        viewBox="0 0 30 24"
        fill="none"
        aria-hidden
        className="shrink-0"
      >
        <circle cx="7" cy="16" r="6" stroke="currentColor" strokeWidth="2" className="text-brand" />
        <circle cx="23" cy="16" r="6" stroke="currentColor" strokeWidth="2" className="text-brand" />
        <path
          d="M7 16 12 6h6l5 10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-brand"
        />
        <circle cx="15" cy="16" r="2.4" className="fill-accent" />
      </svg>
      <span className="font-(family-name:--font-display) text-[1.0625rem] font-semibold tracking-[-0.03em]">
        Cykelbørsen
      </span>
    </Link>
  );
}
