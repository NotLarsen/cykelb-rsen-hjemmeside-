import Link from "next/link";
import { cn } from "@/lib/cn";
import { categoryLabel } from "@/lib/data/categories";
import {
  bikeTitle,
  conditionLabel,
  formatDistance,
  formatListedAge,
  formatPrice,
  isNewListing,
} from "@/lib/format";
import type { Bicycle } from "@/lib/types";
import { BikeImage } from "@/components/bike/bike-image";
import { FavouriteButton } from "@/components/bike/favourite-button";
import { Badge } from "@/components/ui/badge";
import { PinIcon, ShieldIcon, StoreIcon, UserIcon } from "@/components/ui/icons";

export type BicycleCardVariant = "default" | "compact" | "featured";

export interface BicycleCardProps {
  bike: Bicycle;
  variant?: BicycleCardVariant;
  /** Distance from the user's chosen location, when there is one. */
  distanceKm?: number;
  /** Set on the first cards above the fold so the LCP image isn't lazy. */
  priority?: boolean;
  className?: string;
}

/**
 * The single listing card used everywhere in the app.
 *
 * Hierarchy is fixed and deliberate: image → what it is → what it costs →
 * the four facts that decide a click (size, condition, location, seller).
 * Anything else belongs on the detail page.
 */
export function BicycleCard({
  bike,
  variant = "default",
  distanceKm,
  priority,
  className,
}: BicycleCardProps) {
  const title = bikeTitle(bike);
  const href = `/cykel/${bike.slug}`;

  if (variant === "compact") {
    return (
      <article
        className={cn(
          "group relative flex items-center gap-3.5 rounded-lg border border-line bg-surface p-3",
          "transition-colors duration-150 hover:border-line-strong",
          className,
        )}
      >
        <div className="size-20 shrink-0 overflow-hidden rounded-md bg-surface-sunken">
          <BikeImage bike={bike} view="side" alt="" className="size-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-h4">
            <Link href={href} className="after:absolute after:inset-0 hover:underline">
              {title}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-small text-ink-muted">
            {bike.frameSize.label} · {conditionLabel(bike.condition)} · {bike.place.city}
          </p>
          <p data-numeric className="mt-1 text-h4 text-ink">
            {formatPrice(bike.price)}
          </p>
        </div>
      </article>
    );
  }

  const featured = variant === "featured";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface",
        "transition-[border-color,box-shadow,transform] duration-200",
        "hover:border-line-strong hover:shadow-card focus-within:border-line-strong",
        className,
      )}
    >
      {/* ------------------------------------------------------------ image */}
      <div
        className={cn(
          "relative overflow-hidden bg-surface-sunken",
          featured ? "aspect-3/2" : "aspect-4/3",
        )}
      >
        <BikeImage
          bike={bike}
          view="side"
          alt={`${title} — ${categoryLabel(bike.category)}`}
          priority={priority}
          className={cn(
            "size-full object-cover transition-transform duration-500 ease-(--ease-out-soft)",
            "group-hover:scale-[1.035]",
          )}
        />

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {isNewListing(bike) && <Badge tone="inverse">Ny annonce</Badge>}
            {bike.previousPrice && <Badge tone="accent">Pris sat ned</Badge>}
          </div>
          <div className="pointer-events-auto">
            <FavouriteButton id={bike.id} title={title} />
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- body */}
      <div className={cn("flex flex-1 flex-col p-4", featured && "sm:p-5")}>
        <h3 className={cn(featured ? "text-h3" : "text-h4", "text-ink")}>
          <Link
            href={href}
            className="rounded-xs after:absolute after:inset-0 hover:underline decoration-1 underline-offset-2"
          >
            {title}
          </Link>
        </h3>

        <p className="mt-1 flex items-baseline gap-2">
          <span data-numeric className="text-price text-ink">
            {formatPrice(bike.price)}
          </span>
          {bike.previousPrice && (
            <span data-numeric className="text-small text-ink-subtle line-through">
              {formatPrice(bike.previousPrice)}
            </span>
          )}
        </p>

        <p className="mt-2.5 text-small text-ink-muted">
          {[
            categoryLabel(bike.category),
            bike.frameSize.label,
            conditionLabel(bike.condition),
          ].join(" · ")}
        </p>

        {featured && (
          <p className="mt-2 line-clamp-2 text-small text-ink-muted">{bike.description}</p>
        )}

        {/* ---------------------------------------------------- seller/trust */}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3.5 text-small text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <PinIcon size={15} className="text-ink-subtle" />
            {bike.place.city}
            {distanceKm !== undefined && (
              <span className="text-ink-subtle">· {formatDistance(distanceKm)}</span>
            )}
          </span>

          <span className="inline-flex items-center gap-1.5">
            {bike.sellerType === "forhandler" ? (
              <>
                <StoreIcon size={15} className="text-ink-subtle" />
                Forhandler
              </>
            ) : (
              <>
                <UserIcon size={15} className="text-ink-subtle" />
                Privat
              </>
            )}
          </span>

          {bike.warrantyMonths && (
            <span className="inline-flex items-center gap-1.5 text-positive">
              <ShieldIcon size={15} />
              {bike.warrantyMonths} mdr. garanti
            </span>
          )}

          <span className="ml-auto text-ink-subtle">{formatListedAge(bike.daysAgo)}</span>
        </div>
      </div>
    </article>
  );
}

/**
 * Horizontal scroller used by every discovery row on the homepage. Scroll
 * snapping plus a visible next-card edge tells the user there is more without
 * needing arrows on touch devices.
 */
export function BicycleRow({
  bikes,
  distances,
  ariaLabel,
}: {
  bikes: Bicycle[];
  distances?: Record<string, number>;
  ariaLabel: string;
}) {
  return (
    <ul className="edge-scroller" aria-label={ariaLabel}>
      {bikes.map((bike) => (
        <li key={bike.id} className="w-[17rem] sm:w-[19rem]">
          <BicycleCard bike={bike} distanceKm={distances?.[bike.id]} className="h-full" />
        </li>
      ))}
    </ul>
  );
}

export function BicycleGrid({
  bikes,
  distances,
  columns = 4,
  ariaLabel,
}: {
  bikes: Bicycle[];
  distances?: Record<string, number>;
  columns?: 3 | 4;
  ariaLabel?: string;
}) {
  return (
    <ul
      aria-label={ariaLabel}
      className={cn(
        "grid grid-cols-2 gap-4 sm:gap-5 lg:gap-6",
        columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
      )}
    >
      {bikes.map((bike, index) => (
        <li key={bike.id} className="min-w-0">
          <BicycleCard
            bike={bike}
            distanceKm={distances?.[bike.id]}
            priority={index < 4}
            className="h-full"
          />
        </li>
      ))}
    </ul>
  );
}
