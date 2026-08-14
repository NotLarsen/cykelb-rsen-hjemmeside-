import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-sm", className)} />;
}

/**
 * Mirrors BicycleCard's exact layout so the grid doesn't reflow when results
 * land — the single biggest cause of layout shift on a marketplace.
 */
export function BicycleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <Skeleton className="aspect-4/3 rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-6 w-28" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-20" />
        </div>
      </div>
    </div>
  );
}

export function ResultsSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6"
      role="status"
      aria-label="Henter cykler"
    >
      {Array.from({ length: count }, (_, i) => (
        <BicycleCardSkeleton key={i} />
      ))}
    </div>
  );
}
