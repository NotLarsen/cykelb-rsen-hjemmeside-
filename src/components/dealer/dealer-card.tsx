import Link from "next/link";
import { cn } from "@/lib/cn";
import { categoryName } from "@/lib/data/categories";
import { formatPrice } from "@/lib/format";
import type { CategorySlug, Dealer } from "@/lib/types";
import { PinIcon, ShieldIcon } from "@/components/ui/icons";

export interface DealerCardProps {
  dealer: Dealer;
  count: number;
  from?: number;
  categories?: CategorySlug[];
  className?: string;
}

export function DealerCard({
  dealer,
  count,
  from,
  categories = [],
  className,
}: DealerCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-xl border border-line bg-surface p-5",
        "transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-card",
        className,
      )}
    >
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-md text-h4 font-semibold text-white"
          style={{ backgroundColor: dealer.brandColor }}
        >
          {dealer.monogram}
        </span>
        <div className="min-w-0">
          <h3 className="text-h4">
            <Link
              href={`/forhandlere/${dealer.slug}`}
              className="rounded-xs after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-2"
            >
              {dealer.name}
            </Link>
          </h3>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-small text-ink-muted">
            <PinIcon size={14} className="text-ink-subtle" />
            {dealer.city}
          </p>
        </div>
      </div>

      <p className="mt-4 text-body text-ink-muted">{dealer.specialty}</p>

      {categories.length > 0 && (
        <p className="mt-3 text-small text-ink-subtle">
          {categories.slice(0, 3).map(categoryName).join(" · ")}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-small">
        <span data-numeric className="font-medium text-ink">
          {count} {count === 1 ? "cykel" : "cykler"}
        </span>
        {from !== undefined && (
          <span data-numeric className="text-ink-muted">
            fra {formatPrice(from)}
          </span>
        )}
        {dealer.warrantyMonths && (
          <span className="inline-flex items-center gap-1.5 text-positive">
            <ShieldIcon size={14} />
            {dealer.warrantyMonths} mdr. garanti
          </span>
        )}
      </div>

      <p aria-hidden className="mt-4 text-body font-medium text-brand">
        Se forhandler →
      </p>
    </article>
  );
}
