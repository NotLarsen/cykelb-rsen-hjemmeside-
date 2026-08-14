import type { BikeQuery, CategorySlug, Condition, SellerType, SortKey } from "@/lib/types";

/**
 * Single source of truth for translating between the URL and `BikeQuery`.
 *
 * Filter state lives in the URL, not in React state. That means every
 * marketplace view is shareable, bookmarkable, back-button-correct and
 * server-rendered — and "gem denne søgning" is just storing a query string.
 *
 * Param names are Danish so the URLs read like the site.
 */

export const PARAM = {
  q: "q",
  category: "kategori",
  brand: "maerke",
  minPrice: "minpris",
  maxPrice: "maxpris",
  condition: "stand",
  sellerType: "saelger",
  size: "stoerrelse",
  near: "naer",
  radius: "radius",
  frameMaterial: "materiale",
  groupset: "gruppe",
  brakes: "bremser",
  gearSystem: "gear",
  suspension: "affjedring",
  wheelSize: "hjul",
  motorPosition: "motor",
  motorBrand: "motormaerke",
  minBattery: "batteri",
  maxWeight: "vaegt",
  wheelCount: "hjulantal",
  sort: "sortering",
  page: "side",
} as const;

const sortKeys: SortKey[] = ["relevans", "nyeste", "pris-lav", "pris-hoej", "afstand"];

export type RawParams = Record<string, string | string[] | undefined>;

function list(value: string | string[] | undefined): string[] | undefined {
  if (value === undefined) return undefined;
  const values = (Array.isArray(value) ? value : [value])
    .flatMap((entry) => entry.split(","))
    .map((entry) => entry.trim())
    .filter(Boolean);
  return values.length ? values : undefined;
}

function num(value: string | string[] | undefined): number | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  if (!first) return undefined;
  const parsed = Number.parseInt(first, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function single(value: string | string[] | undefined): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.trim() || undefined;
}

export function parseQuery(params: RawParams): BikeQuery {
  const sort = single(params[PARAM.sort]) as SortKey | undefined;

  return {
    q: single(params[PARAM.q]),
    category: list(params[PARAM.category]) as CategorySlug[] | undefined,
    brand: list(params[PARAM.brand]),
    minPrice: num(params[PARAM.minPrice]),
    maxPrice: num(params[PARAM.maxPrice]),
    condition: list(params[PARAM.condition]) as Condition[] | undefined,
    sellerType: list(params[PARAM.sellerType]) as SellerType[] | undefined,
    size: list(params[PARAM.size]),
    near: single(params[PARAM.near]),
    radiusKm: num(params[PARAM.radius]),
    frameMaterial: list(params[PARAM.frameMaterial]),
    groupset: list(params[PARAM.groupset]),
    brakes: list(params[PARAM.brakes]),
    gearSystem: list(params[PARAM.gearSystem]),
    suspension: list(params[PARAM.suspension]),
    wheelSize: list(params[PARAM.wheelSize]),
    motorPosition: list(params[PARAM.motorPosition]),
    motorBrand: list(params[PARAM.motorBrand]),
    minBattery: num(params[PARAM.minBattery]),
    maxWeight: num(params[PARAM.maxWeight]),
    wheelCount: list(params[PARAM.wheelCount])?.map(Number).filter(Number.isFinite),
    sort: sort && sortKeys.includes(sort) ? sort : undefined,
    page: num(params[PARAM.page]),
  };
}

/** Serializes a query back to a canonical, stable search string. */
export function serializeQuery(query: BikeQuery): string {
  const params = new URLSearchParams();

  const setList = (key: string, values?: (string | number)[]) => {
    if (values?.length) params.set(key, values.join(","));
  };
  const setNum = (key: string, value?: number) => {
    if (value !== undefined) params.set(key, String(value));
  };

  if (query.q) params.set(PARAM.q, query.q);
  setList(PARAM.category, query.category);
  setList(PARAM.brand, query.brand);
  setNum(PARAM.minPrice, query.minPrice);
  setNum(PARAM.maxPrice, query.maxPrice);
  setList(PARAM.condition, query.condition);
  setList(PARAM.sellerType, query.sellerType);
  setList(PARAM.size, query.size);
  if (query.near) params.set(PARAM.near, query.near);
  setNum(PARAM.radius, query.radiusKm);
  setList(PARAM.frameMaterial, query.frameMaterial);
  setList(PARAM.groupset, query.groupset);
  setList(PARAM.brakes, query.brakes);
  setList(PARAM.gearSystem, query.gearSystem);
  setList(PARAM.suspension, query.suspension);
  setList(PARAM.wheelSize, query.wheelSize);
  setList(PARAM.motorPosition, query.motorPosition);
  setList(PARAM.motorBrand, query.motorBrand);
  setNum(PARAM.minBattery, query.minBattery);
  setNum(PARAM.maxWeight, query.maxWeight);
  setList(PARAM.wheelCount, query.wheelCount);
  if (query.sort && query.sort !== "relevans") params.set(PARAM.sort, query.sort);
  if (query.page && query.page > 1) params.set(PARAM.page, String(query.page));

  return params.toString();
}

/** Number of user-applied filters, used for the mobile "Filtre (3)" badge. */
export function countActiveFilters(query: BikeQuery): number {
  const lists = [
    query.category,
    query.brand,
    query.condition,
    query.sellerType,
    query.size,
    query.frameMaterial,
    query.groupset,
    query.brakes,
    query.gearSystem,
    query.suspension,
    query.wheelSize,
    query.motorPosition,
    query.motorBrand,
    query.wheelCount,
  ];

  let count = lists.reduce((sum, entry) => sum + (entry?.length ?? 0), 0);
  if (query.minPrice !== undefined || query.maxPrice !== undefined) count += 1;
  if (query.near) count += 1;
  if (query.minBattery !== undefined) count += 1;
  if (query.maxWeight !== undefined) count += 1;
  return count;
}

/**
 * Human-readable summary of a query, used as the default name for a saved
 * search and as the label on the "aktive filtre" chips.
 */
export function describeQuery(
  query: BikeQuery,
  categoryName: (slug: string) => string,
): string {
  const parts: string[] = [];

  if (query.category?.length) parts.push(query.category.map(categoryName).join(" og "));
  else parts.push("Cykler");

  if (query.brand?.length) parts.push(`fra ${query.brand.join(", ")}`);
  if (query.size?.length) parts.push(`str. ${query.size.join("/")}`);

  if (query.minPrice !== undefined && query.maxPrice !== undefined) {
    parts.push(`${query.minPrice.toLocaleString("da-DK")}–${query.maxPrice.toLocaleString("da-DK")} kr.`);
  } else if (query.maxPrice !== undefined) {
    parts.push(`under ${query.maxPrice.toLocaleString("da-DK")} kr.`);
  } else if (query.minPrice !== undefined) {
    parts.push(`over ${query.minPrice.toLocaleString("da-DK")} kr.`);
  }

  if (query.near) parts.push(`nær ${query.near}`);
  if (query.q) parts.push(`«${query.q}»`);

  return parts.join(" · ");
}

/** Everything except the free-text query — "Ryd filtre" keeps the search term. */
export function clearFilters(query: BikeQuery): BikeQuery {
  return { q: query.q, sort: query.sort };
}
