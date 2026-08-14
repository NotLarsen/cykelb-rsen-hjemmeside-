import { bikes } from "@/lib/data/bikes";
import { categories } from "@/lib/data/categories";
import { dealers } from "@/lib/data/dealers";
import { distanceKm, findPlace } from "@/lib/data/places";
import { normalise } from "@/lib/format";
import type {
  Bicycle,
  BikeQuery,
  CategorySlug,
  FacetOption,
  SearchResult,
} from "@/lib/types";

/**
 * The single boundary between the UI and the data source.
 *
 * Every page and component reads inventory through the functions in this file.
 * Swapping the mock generator for a real API means reimplementing these
 * signatures — nothing else in the app touches `src/lib/data`.
 */

export const PAGE_SIZE = 24;

/* ------------------------------------------------------------------ helpers */

const searchIndex = new Map<string, string>(
  bikes.map((bike) => [
    bike.id,
    normalise(
      [
        bike.brand,
        bike.model,
        bike.category,
        bike.place.city,
        bike.place.region,
        bike.frameSize.label,
        bike.specs.groupset,
        bike.specs.motorBrand,
        bike.specs.frameMaterial,
        bike.sellerName,
        String(bike.year),
      ]
        .filter(Boolean)
        .join(" "),
    ),
  ]),
);

function matchesText(bike: Bicycle, q?: string): boolean {
  if (!q?.trim()) return true;
  const haystack = searchIndex.get(bike.id) ?? "";
  return normalise(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

const has = <T,>(selected: T[] | undefined, value: T | undefined): boolean =>
  !selected?.length || (value !== undefined && selected.includes(value));

/** Applies every predicate except the one named, for facet counting. */
function predicates(query: BikeQuery, origin?: { lat: number; lng: number }) {
  return {
    q: (b: Bicycle) => matchesText(b, query.q),
    category: (b: Bicycle) => has(query.category, b.category),
    brand: (b: Bicycle) => has(query.brand, b.brand),
    price: (b: Bicycle) =>
      (query.minPrice === undefined || b.price >= query.minPrice) &&
      (query.maxPrice === undefined || b.price <= query.maxPrice),
    condition: (b: Bicycle) => has(query.condition, b.condition),
    sellerType: (b: Bicycle) => has(query.sellerType, b.sellerType),
    size: (b: Bicycle) => has(query.size, b.frameSize.label),
    near: (b: Bicycle) =>
      !origin ||
      query.radiusKm === undefined ||
      distanceKm(origin, b.place) <= query.radiusKm,
    frameMaterial: (b: Bicycle) => has(query.frameMaterial, b.specs.frameMaterial),
    groupset: (b: Bicycle) => has(query.groupset, b.specs.groupset),
    brakes: (b: Bicycle) => has(query.brakes, b.specs.brakes),
    gearSystem: (b: Bicycle) => has(query.gearSystem, b.specs.gearSystem),
    suspension: (b: Bicycle) => has(query.suspension, b.specs.suspension),
    wheelSize: (b: Bicycle) => has(query.wheelSize, b.specs.wheelSize),
    motorPosition: (b: Bicycle) => has(query.motorPosition, b.specs.motorPosition),
    motorBrand: (b: Bicycle) => has(query.motorBrand, b.specs.motorBrand),
    battery: (b: Bicycle) =>
      query.minBattery === undefined || (b.specs.batteryWh ?? 0) >= query.minBattery,
    weight: (b: Bicycle) =>
      query.maxWeight === undefined || (b.specs.weightKg ?? 0) <= query.maxWeight,
    wheelCount: (b: Bicycle) => has(query.wheelCount, b.specs.wheelCount),
  };
}

type PredicateKey = keyof ReturnType<typeof predicates>;

function applyAll(
  query: BikeQuery,
  origin?: { lat: number; lng: number },
  except?: PredicateKey,
): Bicycle[] {
  const checks = predicates(query, origin);
  const active = (Object.keys(checks) as PredicateKey[]).filter((k) => k !== except);
  return bikes.filter((bike) => active.every((key) => checks[key](bike)));
}

/* ------------------------------------------------------------------- search */

function relevanceScore(bike: Bicycle): number {
  // Fresh, well-described, in-good-condition listings rank higher. Dealer and
  // private listings are treated equally — this is not a paid placement model.
  let score = 100 - Math.min(bike.daysAgo, 90);
  if (bike.condition === "som-ny" || bike.condition === "ny") score += 12;
  if (bike.condition === "slidt") score -= 25;
  if (bike.previousPrice) score += 6;
  if (bike.featured) score += 8;
  return score;
}

export function searchBikes(query: BikeQuery): SearchResult {
  const origin = query.near ? findPlace(query.near) : undefined;
  const matched = applyAll(query, origin);

  const distances: Record<string, number> | undefined = origin
    ? Object.fromEntries(matched.map((b) => [b.id, distanceKm(origin, b.place)]))
    : undefined;

  const sorted = [...matched];
  switch (query.sort) {
    case "pris-lav":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "pris-hoej":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "nyeste":
      sorted.sort((a, b) => a.daysAgo - b.daysAgo || a.price - b.price);
      break;
    case "afstand":
      if (distances) {
        sorted.sort((a, b) => (distances[a.id] ?? 1e9) - (distances[b.id] ?? 1e9));
        break;
      }
      sorted.sort((a, b) => relevanceScore(b) - relevanceScore(a));
      break;
    default:
      sorted.sort((a, b) => relevanceScore(b) - relevanceScore(a));
  }

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, query.page ?? 1), pageCount);
  const items = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return { items, total: sorted.length, page, pageCount, distances };
}

/* ------------------------------------------------------------------- facets */

function countBy(
  list: Bicycle[],
  read: (bike: Bicycle) => string | undefined,
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const bike of list) {
    const value = read(bike);
    if (value === undefined) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function toOptions(
  counts: Map<string, number>,
  order?: string[],
  label: (value: string) => string = (v) => v,
): FacetOption[] {
  const options = [...counts.entries()].map(([value, count]) => ({
    value,
    label: label(value),
    count,
  }));

  if (order) {
    return options.sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value));
  }
  return options.sort((a, b) => a.label.localeCompare(b.label, "da", { numeric: true }));
}

export interface Facets {
  category: FacetOption[];
  brand: FacetOption[];
  size: FacetOption[];
  condition: FacetOption[];
  sellerType: FacetOption[];
  frameMaterial: FacetOption[];
  groupset: FacetOption[];
  brakes: FacetOption[];
  gearSystem: FacetOption[];
  suspension: FacetOption[];
  wheelSize: FacetOption[];
  motorPosition: FacetOption[];
  motorBrand: FacetOption[];
  wheelCount: FacetOption[];
  priceRange: [number, number];
}

/**
 * Facet counts exclude their own dimension, so ticking one brand doesn't zero
 * out every other brand's count — the standard behaviour users expect.
 */
export function buildFacets(query: BikeQuery): Facets {
  const origin = query.near ? findPlace(query.near) : undefined;
  const forDimension = (key: PredicateKey) => applyAll(query, origin, key);

  const all = applyAll(query, origin, "price");
  const prices = all.map((b) => b.price);

  return {
    category: toOptions(
      countBy(forDimension("category"), (b) => b.category),
      categories.map((c) => c.slug),
      (value) => categories.find((c) => c.slug === value)?.name ?? value,
    ),
    brand: toOptions(countBy(forDimension("brand"), (b) => b.brand)),
    size: toOptions(countBy(forDimension("size"), (b) => b.frameSize.label)),
    condition: toOptions(
      countBy(forDimension("condition"), (b) => b.condition),
      ["ny", "som-ny", "god", "brugt", "slidt"],
    ),
    sellerType: toOptions(countBy(forDimension("sellerType"), (b) => b.sellerType)),
    frameMaterial: toOptions(
      countBy(forDimension("frameMaterial"), (b) => b.specs.frameMaterial),
    ),
    groupset: toOptions(countBy(forDimension("groupset"), (b) => b.specs.groupset)),
    brakes: toOptions(countBy(forDimension("brakes"), (b) => b.specs.brakes)),
    gearSystem: toOptions(countBy(forDimension("gearSystem"), (b) => b.specs.gearSystem)),
    suspension: toOptions(countBy(forDimension("suspension"), (b) => b.specs.suspension)),
    wheelSize: toOptions(countBy(forDimension("wheelSize"), (b) => b.specs.wheelSize)),
    motorPosition: toOptions(
      countBy(forDimension("motorPosition"), (b) => b.specs.motorPosition),
    ),
    motorBrand: toOptions(countBy(forDimension("motorBrand"), (b) => b.specs.motorBrand)),
    wheelCount: toOptions(
      countBy(forDimension("wheelCount"), (b) =>
        b.specs.wheelCount ? String(b.specs.wheelCount) : undefined,
      ),
      ["2", "3"],
      (v) => (v === "3" ? "Tre hjul" : "To hjul"),
    ),
    priceRange: prices.length
      ? [Math.min(...prices), Math.max(...prices)]
      : [0, 50000],
  };
}

/* --------------------------------------------------------------- collections */

export function getFeatured(limit = 8): Bicycle[] {
  return bikes
    .filter((b) => b.featured)
    .sort((a, b) => relevanceScore(b) - relevanceScore(a))
    .slice(0, limit);
}

export function getNewest(limit = 10): Bicycle[] {
  return [...bikes].sort((a, b) => a.daysAgo - b.daysAgo).slice(0, limit);
}

export function getByCategory(category: CategorySlug, limit?: number): Bicycle[] {
  const list = bikes
    .filter((b) => b.category === category)
    .sort((a, b) => relevanceScore(b) - relevanceScore(a));
  return limit ? list.slice(0, limit) : list;
}

export function countByCategory(): Record<CategorySlug, number> {
  const counts = {} as Record<CategorySlug, number>;
  for (const category of categories) counts[category.slug] = 0;
  for (const bike of bikes) counts[bike.category] += 1;
  return counts;
}

export function getNearby(
  postalCode: string,
  limit = 10,
  excludeId?: string,
): { items: Bicycle[]; distances: Record<string, number>; placeName?: string } {
  const origin = findPlace(postalCode);
  if (!origin) return { items: [], distances: {} };

  const scored = bikes
    .filter((b) => b.id !== excludeId)
    .map((bike) => ({ bike, km: distanceKm(origin, bike.place) }))
    .sort((a, b) => a.km - b.km || a.bike.daysAgo - b.bike.daysAgo)
    .slice(0, limit);

  return {
    items: scored.map((s) => s.bike),
    distances: Object.fromEntries(scored.map((s) => [s.bike.id, s.km])),
    placeName: origin.city,
  };
}

/* ---------------------------------------------------------------- good value

   "Gode fund" must be defensible. Two signals only, both measurable:
   1. The seller has lowered the price on this listing.
   2. The price is meaningfully below the median for the same category and
      condition, computed over the actual inventory.
   No market-value claims are made beyond what the data supports.            */

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

const medianByGroup = (() => {
  const groups = new Map<string, number[]>();
  for (const bike of bikes) {
    const key = `${bike.category}|${bike.condition}`;
    groups.set(key, [...(groups.get(key) ?? []), bike.price]);
  }
  return new Map([...groups].map(([key, values]) => [key, median(values)]));
})();

export type ValueSignal =
  | { kind: "reduced"; percent: number; from: number }
  | { kind: "under-median"; percent: number; median: number };

export function valueSignal(bike: Bicycle): ValueSignal | undefined {
  if (bike.previousPrice && bike.previousPrice > bike.price) {
    return {
      kind: "reduced",
      percent: Math.round(((bike.previousPrice - bike.price) / bike.previousPrice) * 100),
      from: bike.previousPrice,
    };
  }

  const groupMedian = medianByGroup.get(`${bike.category}|${bike.condition}`) ?? 0;
  if (groupMedian > 0 && bike.price < groupMedian * 0.85) {
    return {
      kind: "under-median",
      percent: Math.round(((groupMedian - bike.price) / groupMedian) * 100),
      median: groupMedian,
    };
  }
  return undefined;
}

export function getDeals(limit = 8): { bike: Bicycle; signal: ValueSignal }[] {
  return bikes
    .map((bike) => ({ bike, signal: valueSignal(bike) }))
    .filter((entry): entry is { bike: Bicycle; signal: ValueSignal } => Boolean(entry.signal))
    .filter((entry) => entry.bike.condition !== "slidt")
    .sort((a, b) => b.signal.percent - a.signal.percent)
    .slice(0, limit);
}

/* -------------------------------------------------------------- single bike */

export function getBike(id: string): Bicycle | undefined {
  return bikes.find((b) => b.id === id || b.slug === id);
}

/**
 * Similar listings: same category first, then closest on size and price.
 * Deliberately never returns nothing — a dead end is worse than a loose match.
 */
export function getSimilar(bike: Bicycle, limit = 4): Bicycle[] {
  const sameCategory = bikes.filter((b) => b.id !== bike.id && b.category === bike.category);

  const scored = sameCategory.map((candidate) => {
    let score = 0;
    if (candidate.frameSize.label === bike.frameSize.label) score += 40;
    else if (
      candidate.frameSize.cm &&
      bike.frameSize.cm &&
      Math.abs(candidate.frameSize.cm - bike.frameSize.cm) <= 2
    ) {
      score += 24;
    }
    if (candidate.brand === bike.brand) score += 12;
    score -= Math.min(40, Math.abs(candidate.price - bike.price) / Math.max(bike.price, 1) * 60);
    score -= candidate.daysAgo / 20;
    return { candidate, score };
  });

  const best = scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.candidate);

  if (best.length >= limit) return best;

  // Top up from adjacent categories rather than showing a short row.
  const filler = bikes
    .filter((b) => b.id !== bike.id && !best.includes(b))
    .sort((a, b) => Math.abs(a.price - bike.price) - Math.abs(b.price - bike.price));

  return [...best, ...filler].slice(0, limit);
}

/* ---------------------------------------------------------------- suggestions

   Search suggestions come from the actual inventory, so we never suggest a
   query that returns nothing.                                               */

export interface Suggestion {
  label: string;
  hint: string;
  href: string;
  kind: "maerke" | "model" | "kategori" | "sted";
}

const brandCounts = countBy(bikes, (b) => b.brand);
const modelCounts = countBy(bikes, (b) => `${b.brand} ${b.model}`);
const cityCounts = countBy(bikes, (b) => b.place.city);

/**
 * Compact suggestion index handed to the client so the search overlay can
 * respond on every keystroke without shipping the whole inventory or making a
 * round trip. Roughly 100 short records.
 */
export function getSuggestionSeeds(): Suggestion[] {
  const seeds: Suggestion[] = [];

  for (const [brand, count] of brandCounts) {
    seeds.push({
      label: brand,
      hint: `${count} cykler`,
      href: `/cykler?maerke=${encodeURIComponent(brand)}`,
      kind: "maerke",
    });
  }
  for (const [model, count] of modelCounts) {
    seeds.push({
      label: model,
      hint: `${count} ${count === 1 ? "cykel" : "cykler"}`,
      href: `/cykler?q=${encodeURIComponent(model)}`,
      kind: "model",
    });
  }
  for (const category of categories) {
    seeds.push({
      label: category.name,
      hint: "Kategori",
      href: `/cykler/${category.slug}`,
      kind: "kategori",
    });
  }
  for (const [city, count] of cityCounts) {
    seeds.push({
      label: city,
      hint: `${count} cykler`,
      href: `/cykler?q=${encodeURIComponent(city)}`,
      kind: "sted",
    });
  }

  return seeds;
}

export function suggest(input: string, limit = 7): Suggestion[] {
  const q = normalise(input);
  if (q.length < 1) return [];

  const out: Suggestion[] = [];

  for (const [brand, count] of brandCounts) {
    if (normalise(brand).startsWith(q)) {
      out.push({
        label: brand,
        hint: `${count} cykler`,
        href: `/cykler?maerke=${encodeURIComponent(brand)}`,
        kind: "maerke",
      });
    }
  }

  for (const [model, count] of modelCounts) {
    if (normalise(model).includes(q)) {
      out.push({
        label: model,
        hint: `${count} ${count === 1 ? "cykel" : "cykler"}`,
        href: `/cykler?q=${encodeURIComponent(model)}`,
        kind: "model",
      });
    }
  }

  for (const category of categories) {
    if (normalise(category.name).includes(q) || normalise(category.singular).includes(q)) {
      out.push({
        label: category.name,
        hint: "Kategori",
        href: `/cykler/${category.slug}`,
        kind: "kategori",
      });
    }
  }

  for (const [city, count] of cityCounts) {
    if (normalise(city).startsWith(q)) {
      out.push({
        label: city,
        hint: `${count} cykler i nærheden`,
        href: `/cykler?q=${encodeURIComponent(city)}`,
        kind: "sted",
      });
    }
  }

  // Brands before models before categories before places, then shortest first
  // so "Trek" outranks "Trek Checkpoint ALR 5".
  const rank = { maerke: 0, model: 1, kategori: 2, sted: 3 } as const;
  return out
    .sort((a, b) => rank[a.kind] - rank[b.kind] || a.label.length - b.label.length)
    .slice(0, limit);
}

/* -------------------------------------------------------------- dealer views */

export function getDealerBikes(slug: string): Bicycle[] {
  return bikes
    .filter((b) => b.dealerSlug === slug)
    .sort((a, b) => relevanceScore(b) - relevanceScore(a));
}

export function dealerStats(slug: string) {
  const list = getDealerBikes(slug);
  const dealer = dealers.find((d) => d.slug === slug);
  return {
    count: list.length,
    from: list.length ? Math.min(...list.map((b) => b.price)) : undefined,
    categories: [...new Set(list.map((b) => b.category))],
    warrantyMonths: dealer?.warrantyMonths,
  };
}

/**
 * Compact listing index for the pages that resolve ids stored in the browser
 * (favourites, recently viewed). Descriptions are the bulk of a listing's
 * payload and cards never show them, so they are dropped here.
 */
export function getListingIndex(): Bicycle[] {
  return bikes.map((bike) => ({ ...bike, description: "" }));
}

export function totalListings(): number {
  return bikes.length;
}

export function dealerListingShare(): number {
  const dealerCount = bikes.filter((b) => b.sellerType === "forhandler").length;
  return Math.round((dealerCount / bikes.length) * 100);
}
