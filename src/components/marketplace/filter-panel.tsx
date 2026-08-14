"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { categories } from "@/lib/data/categories";
import { majorCities } from "@/lib/data/places";
import { conditionLabels, formatNumber, sellerTypeLabels } from "@/lib/format";
import type { Facets } from "@/lib/repository";
import { clearFilters, serializeQuery } from "@/lib/url-query";
import type { BikeQuery, CategorySlug, Condition, FacetOption, FilterKey, SellerType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { CheckboxRow, Select } from "@/components/ui/field";
import { ChevronDownIcon } from "@/components/ui/icons";

/**
 * Progressive disclosure rule.
 *
 * Battery capacity is meaningless on a road bike and groupset is meaningless
 * on a cargo bike. Extra filters only appear once the category is narrow
 * enough for them to mean something — with one category selected you get its
 * full set; with two you get what they have in common.
 */
function resolveExtras(selected: CategorySlug[] | undefined): Set<FilterKey> {
  if (!selected?.length || selected.length > 2) return new Set();

  const sets = selected.map(
    (slug) => new Set(categories.find((c) => c.slug === slug)?.filters ?? []),
  );

  const [first, ...rest] = sets;
  const result = new Set(first);
  for (const other of rest) {
    for (const key of result) if (!other.has(key)) result.delete(key);
  }
  return result;
}

function FilterGroup({
  title,
  children,
  defaultOpen = true,
  count,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  count?: number;
}) {
  return (
    <details open={defaultOpen} className="group border-b border-line py-1 last:border-b-0">
      <summary
        className={cn(
          "flex min-h-12 cursor-pointer list-none items-center justify-between gap-2",
          "rounded-sm px-1 text-h4 text-ink marker:content-none hover:text-brand",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        )}
      >
        <span className="flex items-center gap-2">
          {title}
          {count ? (
            <span
              data-numeric
              className="rounded-xs bg-brand-tint px-1.5 py-0.5 text-label text-brand"
            >
              {count}
            </span>
          ) : null}
        </span>
        <ChevronDownIcon
          size={18}
          className="shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="pb-4 pt-1">{children}</div>
    </details>
  );
}

/** Long facet lists collapse to eight rows with a "vis alle" toggle. */
function CheckboxList({
  options,
  selected,
  onToggle,
  limit = 8,
  label,
}: {
  options: FacetOption[];
  selected: string[];
  onToggle: (value: string) => void;
  limit?: number;
  label: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? options : options.slice(0, limit);

  if (options.length === 0) {
    return <p className="px-1 py-2 text-small text-ink-subtle">Ingen valgmuligheder her.</p>;
  }

  return (
    <div>
      <div role="group" aria-label={label}>
        {visible.map((option) => (
          <CheckboxRow
            key={option.value}
            label={option.label}
            count={option.count}
            checked={selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
        ))}
      </div>
      {options.length > limit && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 px-1 text-small font-medium text-brand hover:underline"
        >
          {expanded ? "Vis færre" : `Vis alle ${options.length}`}
        </button>
      )}
    </div>
  );
}

const pricePresets = [
  { label: "Under 5.000", max: 5000 },
  { label: "5.000–10.000", min: 5000, max: 10000 },
  { label: "10.000–20.000", min: 10000, max: 20000 },
  { label: "Over 20.000", min: 20000 },
];

export interface FilterPanelProps {
  facets: Facets;
  query: BikeQuery;
  /** Path the filters navigate to — `/cykler` or a category landing page. */
  basePath: string;
  /** On a category landing page the category is part of the URL, not a filter. */
  lockedCategory?: CategorySlug;
  onApplied?: () => void;
}

export function FilterPanel({
  facets,
  query: committedQuery,
  basePath,
  lockedCategory,
  onApplied,
}: FilterPanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Filter state is owned by the URL, which means a tick doesn't register
  // until the server responds. `useOptimistic` renders the new state
  // immediately and reconciles when the navigation lands.
  const [query, setOptimisticQuery] = useOptimistic(committedQuery);

  const [minPrice, setMinPrice] = useState(committedQuery.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(committedQuery.maxPrice?.toString() ?? "");

  const extras = resolveExtras(lockedCategory ? [lockedCategory] : query.category);

  const apply = (next: BikeQuery) => {
    const search = serializeQuery({ ...next, page: undefined });
    startTransition(() => {
      setOptimisticQuery(next);
      router.push(search ? `${basePath}?${search}` : basePath, { scroll: false });
    });
    onApplied?.();
  };

  const toggleIn = <T extends string>(current: T[] | undefined, value: T): T[] | undefined => {
    const set = new Set(current ?? []);
    if (set.has(value)) set.delete(value);
    else set.add(value);
    return set.size ? [...set] : undefined;
  };

  const applyPrice = (min?: number, max?: number) => {
    setMinPrice(min?.toString() ?? "");
    setMaxPrice(max?.toString() ?? "");
    apply({ ...query, minPrice: min, maxPrice: max });
  };

  const commitPriceInputs = () => {
    const min = minPrice ? Number.parseInt(minPrice, 10) : undefined;
    const max = maxPrice ? Number.parseInt(maxPrice, 10) : undefined;
    if (min === query.minPrice && max === query.maxPrice) return;
    apply({ ...query, minPrice: min, maxPrice: max });
  };

  return (
    <div aria-busy={pending}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-label uppercase text-ink-subtle">Filtre</h2>
        <button
          type="button"
          onClick={() => apply(clearFilters(query))}
          className="rounded-xs px-1 text-small font-medium text-brand hover:underline"
        >
          Ryd alle
        </button>
      </div>

      {/* ---------------------------------------------------------- pris */}
      <FilterGroup title="Pris">
        <ul className="mb-3 flex flex-wrap gap-2">
          {pricePresets.map((preset) => {
            const active = query.minPrice === preset.min && query.maxPrice === preset.max;
            return (
              <li key={preset.label}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => applyPrice(active ? undefined : preset.min, active ? undefined : preset.max)}
                  className={cn(
                    "inline-flex h-9 items-center rounded-sm border px-3 text-small transition-colors",
                    active
                      ? "border-brand bg-brand-tint font-medium text-brand"
                      : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                  )}
                >
                  {preset.label}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label htmlFor="filter-minpris" className="sr-only">
              Laveste pris i kroner
            </label>
            <input
              id="filter-minpris"
              inputMode="numeric"
              placeholder="Fra"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value.replace(/\D/g, ""))}
              onBlur={commitPriceInputs}
              onKeyDown={(event) => event.key === "Enter" && commitPriceInputs()}
              className="h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-body text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
            />
          </div>
          <span aria-hidden className="text-ink-subtle">
            –
          </span>
          <div className="flex-1">
            <label htmlFor="filter-maxpris" className="sr-only">
              Højeste pris i kroner
            </label>
            <input
              id="filter-maxpris"
              inputMode="numeric"
              placeholder="Til"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value.replace(/\D/g, ""))}
              onBlur={commitPriceInputs}
              onKeyDown={(event) => event.key === "Enter" && commitPriceInputs()}
              className="h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-body text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
            />
          </div>
        </div>
        <p className="mt-2 px-1 text-small text-ink-subtle">
          Udbuddet går fra {formatNumber(facets.priceRange[0])} til{" "}
          {formatNumber(facets.priceRange[1])} kr.
        </p>
      </FilterGroup>

      {/* ------------------------------------------------------ kategori */}
      {!lockedCategory && (
        <FilterGroup title="Cykeltype" count={query.category?.length}>
          <CheckboxList
            label="Cykeltype"
            options={facets.category}
            selected={query.category ?? []}
            limit={7}
            onToggle={(value) =>
              apply({
                ...query,
                category: toggleIn(query.category, value as CategorySlug),
              })
            }
          />
        </FilterGroup>
      )}

      {/* --------------------------------------------------------- mærke */}
      <FilterGroup title="Mærke" count={query.brand?.length}>
        <CheckboxList
          label="Mærke"
          options={facets.brand}
          selected={query.brand ?? []}
          onToggle={(value) => apply({ ...query, brand: toggleIn(query.brand, value) })}
        />
      </FilterGroup>

      {/* -------------------------------------------------- stelstørrelse */}
      <FilterGroup title="Stelstørrelse" count={query.size?.length}>
        <CheckboxList
          label="Stelstørrelse"
          options={facets.size}
          selected={query.size ?? []}
          onToggle={(value) => apply({ ...query, size: toggleIn(query.size, value) })}
        />
        <p className="mt-2 px-1 text-small text-ink-subtle">
          Usikker på størrelsen?{" "}
          <Link
            href="/guide/saadan-finder-du-den-rigtige-stelstoerrelse"
            className="text-brand underline underline-offset-2"
          >
            Se guiden
          </Link>
        </p>
      </FilterGroup>

      {/* --------------------------------------------------------- stand */}
      <FilterGroup title="Stand" count={query.condition?.length}>
        <CheckboxList
          label="Stand"
          options={facets.condition.map((option) => ({
            ...option,
            label: conditionLabels[option.value as Condition] ?? option.label,
          }))}
          selected={query.condition ?? []}
          onToggle={(value) =>
            apply({ ...query, condition: toggleIn(query.condition, value as Condition) })
          }
        />
      </FilterGroup>

      {/* ------------------------------------------------------- sælger */}
      <FilterGroup title="Sælger" count={query.sellerType?.length}>
        <CheckboxList
          label="Sælger"
          options={facets.sellerType.map((option) => ({
            ...option,
            label: sellerTypeLabels[option.value as SellerType] ?? option.label,
          }))}
          selected={query.sellerType ?? []}
          onToggle={(value) =>
            apply({ ...query, sellerType: toggleIn(query.sellerType, value as SellerType) })
          }
        />
      </FilterGroup>

      {/* ---------------------------------------------------------- sted */}
      <FilterGroup title="Sted" count={query.near ? 1 : 0}>
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <label htmlFor="filter-postnummer" className="sr-only">
                Postnummer
              </label>
              <input
                id="filter-postnummer"
                inputMode="numeric"
                maxLength={4}
                placeholder="Postnummer"
                defaultValue={query.near ?? ""}
                onBlur={(event) => {
                  const value = event.target.value.replace(/\D/g, "");
                  if (value.length === 4 && value !== query.near) {
                    apply({ ...query, near: value, radiusKm: query.radiusKm ?? 25 });
                  } else if (!value && query.near) {
                    apply({ ...query, near: undefined, radiusKm: undefined });
                  }
                }}
                className="h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-body text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <Select
                label="Radius"
                hideLabel
                value={query.radiusKm ?? 25}
                disabled={!query.near}
                onChange={(event) =>
                  apply({ ...query, radiusKm: Number.parseInt(event.target.value, 10) })
                }
              >
                {[10, 25, 50, 100, 200].map((km) => (
                  <option key={km} value={km}>
                    +{km} km
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <ul className="flex flex-wrap gap-2">
            {majorCities.map((city) => (
              <li key={city.postalCode}>
                <button
                  type="button"
                  aria-pressed={query.near === city.postalCode}
                  onClick={() =>
                    apply({
                      ...query,
                      near: query.near === city.postalCode ? undefined : city.postalCode,
                      radiusKm:
                        query.near === city.postalCode ? undefined : query.radiusKm ?? 25,
                    })
                  }
                  className={cn(
                    "inline-flex h-9 items-center rounded-sm border px-3 text-small transition-colors",
                    query.near === city.postalCode
                      ? "border-brand bg-brand-tint font-medium text-brand"
                      : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                  )}
                >
                  {city.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </FilterGroup>

      {/* ---------------------------------------------- category specifics */}
      {extras.has("motorplacering") && facets.motorPosition.length > 0 && (
        <FilterGroup title="Motor" count={query.motorPosition?.length}>
          <CheckboxList
            label="Motorplacering"
            options={facets.motorPosition}
            selected={query.motorPosition ?? []}
            onToggle={(value) =>
              apply({ ...query, motorPosition: toggleIn(query.motorPosition, value) })
            }
          />
        </FilterGroup>
      )}

      {extras.has("motormaerke") && facets.motorBrand.length > 0 && (
        <FilterGroup title="Motormærke" count={query.motorBrand?.length}>
          <CheckboxList
            label="Motormærke"
            options={facets.motorBrand}
            selected={query.motorBrand ?? []}
            onToggle={(value) =>
              apply({ ...query, motorBrand: toggleIn(query.motorBrand, value) })
            }
          />
        </FilterGroup>
      )}

      {extras.has("batteri") && (
        <FilterGroup title="Batteri">
          <Select
            label="Mindste batterikapacitet"
            hideLabel
            value={query.minBattery ?? ""}
            onChange={(event) =>
              apply({
                ...query,
                minBattery: event.target.value
                  ? Number.parseInt(event.target.value, 10)
                  : undefined,
              })
            }
          >
            <option value="">Alle batterier</option>
            {[400, 500, 600, 700].map((wh) => (
              <option key={wh} value={wh}>
                Mindst {wh} Wh
              </option>
            ))}
          </Select>
          <p className="mt-2 px-1 text-small text-ink-subtle">
            Regn med 10–25 km pr. 100 Wh afhængigt af terræn.
          </p>
        </FilterGroup>
      )}

      {extras.has("gruppesaet") && facets.groupset.length > 0 && (
        <FilterGroup title="Gruppesæt" count={query.groupset?.length}>
          <CheckboxList
            label="Gruppesæt"
            options={facets.groupset}
            selected={query.groupset ?? []}
            onToggle={(value) => apply({ ...query, groupset: toggleIn(query.groupset, value) })}
          />
        </FilterGroup>
      )}

      {extras.has("stelmateriale") && facets.frameMaterial.length > 0 && (
        <FilterGroup title="Stelmateriale" count={query.frameMaterial?.length}>
          <CheckboxList
            label="Stelmateriale"
            options={facets.frameMaterial}
            selected={query.frameMaterial ?? []}
            onToggle={(value) =>
              apply({ ...query, frameMaterial: toggleIn(query.frameMaterial, value) })
            }
          />
        </FilterGroup>
      )}

      {extras.has("affjedring") && facets.suspension.length > 0 && (
        <FilterGroup title="Affjedring" count={query.suspension?.length}>
          <CheckboxList
            label="Affjedring"
            options={facets.suspension}
            selected={query.suspension ?? []}
            onToggle={(value) =>
              apply({ ...query, suspension: toggleIn(query.suspension, value) })
            }
          />
        </FilterGroup>
      )}

      {extras.has("hjulstoerrelse") && facets.wheelSize.length > 0 && (
        <FilterGroup title="Hjulstørrelse" count={query.wheelSize?.length}>
          <CheckboxList
            label="Hjulstørrelse"
            options={facets.wheelSize}
            selected={query.wheelSize ?? []}
            onToggle={(value) => apply({ ...query, wheelSize: toggleIn(query.wheelSize, value) })}
          />
        </FilterGroup>
      )}

      {extras.has("gearsystem") && facets.gearSystem.length > 0 && (
        <FilterGroup title="Gearsystem" count={query.gearSystem?.length}>
          <CheckboxList
            label="Gearsystem"
            options={facets.gearSystem}
            selected={query.gearSystem ?? []}
            onToggle={(value) =>
              apply({ ...query, gearSystem: toggleIn(query.gearSystem, value) })
            }
          />
        </FilterGroup>
      )}

      {extras.has("bremser") && facets.brakes.length > 0 && (
        <FilterGroup title="Bremser" count={query.brakes?.length}>
          <CheckboxList
            label="Bremser"
            options={facets.brakes}
            selected={query.brakes ?? []}
            onToggle={(value) => apply({ ...query, brakes: toggleIn(query.brakes, value) })}
          />
        </FilterGroup>
      )}

      {extras.has("hjulantal") && facets.wheelCount.length > 0 && (
        <FilterGroup title="Antal hjul" count={query.wheelCount?.length}>
          <CheckboxList
            label="Antal hjul"
            options={facets.wheelCount}
            selected={(query.wheelCount ?? []).map(String)}
            onToggle={(value) => {
              const current = (query.wheelCount ?? []).map(String);
              const next = toggleIn(current, value)?.map(Number);
              apply({ ...query, wheelCount: next });
            }}
          />
        </FilterGroup>
      )}

      {extras.has("vaegt") && (
        <FilterGroup title="Vægt" defaultOpen={false}>
          <Select
            label="Højeste vægt"
            hideLabel
            value={query.maxWeight ?? ""}
            onChange={(event) =>
              apply({
                ...query,
                maxWeight: event.target.value
                  ? Number.parseInt(event.target.value, 10)
                  : undefined,
              })
            }
          >
            <option value="">Alle vægte</option>
            {[8, 9, 10, 12].map((kg) => (
              <option key={kg} value={kg}>
                Højst {kg} kg
              </option>
            ))}
          </Select>
        </FilterGroup>
      )}

      {extras.size === 0 && !lockedCategory && (
        <p className="mt-4 rounded-md bg-surface-sunken px-3 py-2.5 text-small text-ink-muted">
          Vælg en cykeltype for at filtrere på fx motor, gruppesæt eller affjedring.
        </p>
      )}
    </div>
  );
}

/** Shared by the sidebar and the mobile sheet so behaviour can never diverge. */
export function ResetFiltersButton({
  query,
  basePath,
}: {
  query: BikeQuery;
  basePath: string;
}) {
  const router = useRouter();
  const search = serializeQuery(clearFilters(query));
  return (
    <Button
      variant="secondary"
      fullWidth
      onClick={() => router.push(search ? `${basePath}?${search}` : basePath)}
    >
      Ryd filtre
    </Button>
  );
}
