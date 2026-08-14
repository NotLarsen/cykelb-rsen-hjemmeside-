import Link from "next/link";
import { cn } from "@/lib/cn";
import { BicycleCard } from "@/components/bike/bicycle-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchIcon } from "@/components/ui/icons";
import { serializeQuery } from "@/lib/url-query";
import type { BikeQuery, SearchResult } from "@/lib/types";

/**
 * Server-rendered results grid.
 *
 * Pagination is real links rather than infinite scroll: it keeps the DOM small,
 * makes results crawlable, and means the back button returns you to the page
 * you were on instead of the top of an endless list.
 */
export function Results({
  result,
  query,
  basePath,
}: {
  result: SearchResult;
  query: BikeQuery;
  basePath: string;
}) {
  if (result.total === 0) {
    return (
      <EmptyState
        icon={<SearchIcon size={22} />}
        title="Ingen cykler matcher lige nu"
        description="Prøv at fjerne et filter eller udvide radius. Du kan også gemme søgningen og få besked, når der kommer en cykel der passer."
        action={
          <ButtonLink href={basePath} variant="secondary">
            Ryd filtre
          </ButtonLink>
        }
        secondaryAction={<ButtonLink href="/find-cykel">Hjælp mig med at vælge</ButtonLink>}
      />
    );
  }

  const pageHref = (page: number) => {
    const search = serializeQuery({ ...query, page });
    return search ? `${basePath}?${search}` : basePath;
  };

  return (
    <div>
      <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {result.items.map((bike, index) => (
          <li key={bike.id} className="min-w-0">
            <BicycleCard
              bike={bike}
              distanceKm={result.distances?.[bike.id]}
              priority={index < 3}
              className="h-full"
            />
          </li>
        ))}
      </ul>

      {result.pageCount > 1 && (
        <Pagination page={result.page} pageCount={result.pageCount} href={pageHref} />
      )}
    </div>
  );
}

function Pagination({
  page,
  pageCount,
  href,
}: {
  page: number;
  pageCount: number;
  href: (page: number) => string;
}) {
  // Window of pages around the current one, always including first and last.
  const pages = new Set<number>([1, pageCount, page, page - 1, page + 1]);
  const visible = [...pages].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);

  return (
    <nav aria-label="Sider" className="mt-10 flex items-center justify-center gap-1.5">
      {page > 1 && (
        <Link
          href={href(page - 1)}
          rel="prev"
          className="inline-flex h-11 items-center rounded-md border border-line-strong bg-surface px-4 text-body text-ink hover:border-ink-subtle"
        >
          Forrige
        </Link>
      )}

      <ul className="flex items-center gap-1.5">
        {visible.map((entry, index) => (
          <li key={entry} className="flex items-center gap-1.5">
            {index > 0 && entry - visible[index - 1] > 1 && (
              <span aria-hidden className="px-1 text-ink-subtle">
                …
              </span>
            )}
            <Link
              href={href(entry)}
              aria-current={entry === page ? "page" : undefined}
              data-numeric
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-md border text-body transition-colors",
                entry === page
                  ? "border-brand bg-brand font-medium text-ink-inverse"
                  : "border-line-strong bg-surface text-ink hover:border-ink-subtle",
              )}
            >
              {entry}
              {entry === page && <span className="sr-only">(nuværende side)</span>}
            </Link>
          </li>
        ))}
      </ul>

      {page < pageCount && (
        <Link
          href={href(page + 1)}
          rel="next"
          className="inline-flex h-11 items-center rounded-md border border-line-strong bg-surface px-4 text-body text-ink hover:border-ink-subtle"
        >
          Næste
        </Link>
      )}
    </nav>
  );
}
