import type { ReactNode } from "react";
import { FilterPanel } from "@/components/marketplace/filter-panel";
import { Results } from "@/components/marketplace/results";
import { MarketplaceToolbar } from "@/components/marketplace/toolbar";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/section";
import { buildFacets, searchBikes } from "@/lib/repository";
import type { BikeQuery, CategorySlug } from "@/lib/types";

/**
 * Shared marketplace layout for `/cykler` and every category landing page.
 *
 * The results and facets are computed on the server for the current URL; only
 * the filter controls are client components. That keeps the JavaScript small
 * and makes every filtered view server-rendered and indexable.
 */
export function MarketplaceView({
  title,
  intro,
  query,
  basePath,
  lockedCategory,
  crumbs,
  footer,
}: {
  title: string;
  intro?: ReactNode;
  query: BikeQuery;
  basePath: string;
  lockedCategory?: CategorySlug;
  crumbs: Crumb[];
  footer?: ReactNode;
}) {
  const result = searchBikes(query);
  const facets = buildFacets(query);

  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs items={crumbs} />

        <div className="max-w-2xl">
          <h1 className="text-h1">{title}</h1>
          {intro && <div className="mt-3 text-body-lg text-ink-muted">{intro}</div>}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[17.5rem_1fr] lg:gap-10">
          {/* ------------------------------------------------------ sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain pr-2">
              <FilterPanel
                facets={facets}
                query={query}
                basePath={basePath}
                lockedCategory={lockedCategory}
              />
            </div>
          </aside>

          {/* ------------------------------------------------------ results */}
          <div className="min-w-0">
            <MarketplaceToolbar
              facets={facets}
              query={query}
              basePath={basePath}
              total={result.total}
              lockedCategory={lockedCategory}
            />

            <div className="mt-6">
              <Results result={result} query={query} basePath={basePath} />
            </div>

            {footer}
          </div>
        </div>
      </Container>
    </div>
  );
}
