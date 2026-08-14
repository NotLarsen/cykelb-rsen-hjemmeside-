"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { categories } from "@/lib/data/categories";
import { conditionLabels, pluralBikes, sellerTypeLabels } from "@/lib/format";
import type { Facets } from "@/lib/repository";
import { useSavedSearches } from "@/lib/storage";
import { countActiveFilters, describeQuery, serializeQuery } from "@/lib/url-query";
import type { BikeQuery, CategorySlug, Condition, SellerType, SortKey } from "@/lib/types";
import { FilterPanel, ResetFiltersButton } from "@/components/marketplace/filter-panel";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/dialog";
import { BellIcon, CheckIcon, CloseIcon, SlidersIcon } from "@/components/ui/icons";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "relevans", label: "Mest relevante" },
  { value: "nyeste", label: "Nyeste først" },
  { value: "pris-lav", label: "Laveste pris" },
  { value: "pris-hoej", label: "Højeste pris" },
  { value: "afstand", label: "Nærmeste" },
];

const categoryName = (slug: string) =>
  categories.find((c) => c.slug === slug)?.name ?? slug;

/* --------------------------------------------------------------- chip row */

interface Chip {
  label: string;
  remove: () => BikeQuery;
}

function buildChips(query: BikeQuery): Chip[] {
  const chips: Chip[] = [];

  const withoutFrom = <T,>(list: T[] | undefined, value: T) => {
    const next = (list ?? []).filter((entry) => entry !== value);
    return next.length ? next : undefined;
  };

  for (const value of query.category ?? []) {
    chips.push({
      label: categoryName(value),
      remove: () => ({ ...query, category: withoutFrom(query.category, value) }),
    });
  }
  for (const value of query.brand ?? []) {
    chips.push({
      label: value,
      remove: () => ({ ...query, brand: withoutFrom(query.brand, value) }),
    });
  }
  for (const value of query.size ?? []) {
    chips.push({
      label: `Str. ${value}`,
      remove: () => ({ ...query, size: withoutFrom(query.size, value) }),
    });
  }
  for (const value of query.condition ?? []) {
    chips.push({
      label: conditionLabels[value as Condition] ?? value,
      remove: () => ({ ...query, condition: withoutFrom(query.condition, value) }),
    });
  }
  for (const value of query.sellerType ?? []) {
    chips.push({
      label: sellerTypeLabels[value as SellerType] ?? value,
      remove: () => ({ ...query, sellerType: withoutFrom(query.sellerType, value) }),
    });
  }
  for (const key of ["groupset", "frameMaterial", "suspension", "wheelSize", "gearSystem", "brakes", "motorPosition", "motorBrand"] as const) {
    for (const value of query[key] ?? []) {
      chips.push({
        label: value,
        remove: () => ({ ...query, [key]: withoutFrom(query[key], value) }),
      });
    }
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const label =
      query.minPrice !== undefined && query.maxPrice !== undefined
        ? `${query.minPrice.toLocaleString("da-DK")}–${query.maxPrice.toLocaleString("da-DK")} kr.`
        : query.maxPrice !== undefined
          ? `Under ${query.maxPrice.toLocaleString("da-DK")} kr.`
          : `Over ${query.minPrice!.toLocaleString("da-DK")} kr.`;
    chips.push({
      label,
      remove: () => ({ ...query, minPrice: undefined, maxPrice: undefined }),
    });
  }
  if (query.near) {
    chips.push({
      label: `${query.near} +${query.radiusKm ?? 25} km`,
      remove: () => ({ ...query, near: undefined, radiusKm: undefined }),
    });
  }
  if (query.minBattery !== undefined) {
    chips.push({
      label: `Mindst ${query.minBattery} Wh`,
      remove: () => ({ ...query, minBattery: undefined }),
    });
  }
  if (query.maxWeight !== undefined) {
    chips.push({
      label: `Højst ${query.maxWeight} kg`,
      remove: () => ({ ...query, maxWeight: undefined }),
    });
  }

  return chips;
}

/* ------------------------------------------------------------------ toolbar */

export interface ToolbarProps {
  facets: Facets;
  query: BikeQuery;
  basePath: string;
  total: number;
  lockedCategory?: CategorySlug;
}

export function MarketplaceToolbar({
  facets,
  query,
  basePath,
  total,
  lockedCategory,
}: ToolbarProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);
  const activeCount = countActiveFilters(query);
  const chips = buildChips(query);

  const navigate = (next: BikeQuery) => {
    const search = serializeQuery({ ...next, page: undefined });
    startTransition(() => {
      router.push(search ? `${basePath}?${search}` : basePath, { scroll: false });
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => setSheetOpen(true)}
          className="lg:hidden"
        >
          <SlidersIcon size={18} />
          Filtre
          {activeCount > 0 && (
            <span
              data-numeric
              className="ml-0.5 rounded-xs bg-brand px-1.5 py-0.5 text-label text-ink-inverse"
            >
              {activeCount}
            </span>
          )}
        </Button>

        <p data-numeric aria-live="polite" className="text-body text-ink-muted">
          {pluralBikes(total)}
        </p>

        <div className="ml-auto flex items-center gap-2">
          <SaveSearchButton query={query} total={total} basePath={basePath} />

          <label htmlFor="sortering" className="sr-only">
            Sortér resultater
          </label>
          <div className="relative">
            <select
              id="sortering"
              value={query.sort ?? "relevans"}
              onChange={(event) =>
                navigate({ ...query, sort: event.target.value as SortKey })
              }
              className={cn(
                "h-11 cursor-pointer appearance-none rounded-md border border-line-strong",
                "bg-surface pl-3.5 pr-9 text-body text-ink hover:border-ink-subtle",
                "focus:border-brand focus:outline-none",
              )}
            >
              {sortOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.value === "afstand" && !query.near}
                >
                  {option.label}
                </option>
              ))}
            </select>
            <span
              aria-hidden
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted"
            >
              ▾
            </span>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Aktive filtre">
          {chips.map((chip) => (
            <li key={chip.label}>
              <button
                type="button"
                onClick={() => navigate(chip.remove())}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-sm border border-line-strong",
                  "bg-surface px-3 text-small text-ink transition-colors hover:border-ink-subtle",
                )}
              >
                {chip.label}
                <CloseIcon size={14} className="text-ink-subtle" />
                <span className="sr-only">Fjern filter</span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => navigate({ q: query.q, sort: query.sort })}
              className="inline-flex h-9 items-center px-2 text-small font-medium text-brand hover:underline"
            >
              Ryd alle
            </button>
          </li>
        </ul>
      )}

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filtre"
        description={pluralBikes(total)}
        footer={
          <div className="flex gap-2">
            <ResetFiltersButton query={query} basePath={basePath} />
            <Button fullWidth onClick={() => setSheetOpen(false)}>
              Vis {total} resultater
            </Button>
          </div>
        }
      >
        <FilterPanel
          facets={facets}
          query={query}
          basePath={basePath}
          lockedCategory={lockedCategory}
        />
      </Sheet>
    </>
  );
}

/* -------------------------------------------------------------- save search */

function SaveSearchButton({
  query,
  total,
  basePath,
}: {
  query: BikeQuery;
  total: number;
  basePath: string;
}) {
  const { save, isSaved } = useSavedSearches();
  const [justSaved, setJustSaved] = useState(false);
  const serialized = `${basePath}?${serializeQuery(query)}`;
  const saved = isSaved(serialized) || justSaved;

  return (
    <button
      type="button"
      disabled={saved}
      onClick={() => {
        save({
          name: describeQuery(query, categoryName),
          query: serialized,
          countAtSave: total,
        });
        setJustSaved(true);
      }}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-md border px-3.5 text-body transition-colors",
        saved
          ? "border-positive/30 bg-positive-tint text-positive"
          : "border-line-strong bg-surface text-ink hover:border-ink-subtle",
      )}
    >
      {saved ? <CheckIcon size={17} /> : <BellIcon size={17} />}
      <span className="hidden sm:inline">{saved ? "Søgning gemt" : "Gem søgning"}</span>
      <span className="sm:hidden">{saved ? "Gemt" : "Gem"}</span>
    </button>
  );
}
