import type { Bicycle, Condition, FrameSize, SellerType } from "@/lib/types";

const priceFormatter = new Intl.NumberFormat("da-DK", {
  maximumFractionDigits: 0,
});

/** "12.500 kr." — the way prices are written in Danish classifieds. */
export function formatPrice(dkk: number): string {
  return `${priceFormatter.format(dkk)} kr.`;
}

export function formatNumber(value: number): string {
  return priceFormatter.format(value);
}

export function formatKm(km: number): string {
  return `${priceFormatter.format(km)} km`;
}

export const conditionLabels: Record<Condition, string> = {
  ny: "Ny",
  "som-ny": "Som ny",
  god: "God stand",
  brugt: "Brugt",
  slidt: "Til istandsættelse",
};

/** Ordered best → worst, for filter menus. */
export const conditionOrder: Condition[] = ["ny", "som-ny", "god", "brugt", "slidt"];

export function conditionLabel(condition: Condition): string {
  return conditionLabels[condition];
}

export const sellerTypeLabels: Record<SellerType, string> = {
  forhandler: "Forhandler",
  privat: "Privat",
};

/**
 * Listing age. Takes whole days rather than a date so that server and client
 * always agree — see the note on `Bicycle.daysAgo`.
 */
export function formatListedAge(daysAgo: number): string {
  if (daysAgo <= 0) return "I dag";
  if (daysAgo === 1) return "I går";
  if (daysAgo < 7) return `${daysAgo} dage siden`;
  if (daysAgo < 14) return "1 uge siden";
  if (daysAgo < 31) return `${Math.floor(daysAgo / 7)} uger siden`;
  if (daysAgo < 60) return "1 måned siden";
  return `${Math.floor(daysAgo / 30)} måneder siden`;
}

/** Listings under a week old get the "Ny annonce" treatment. */
export function isNewListing(bike: Pick<Bicycle, "daysAgo">): boolean {
  return bike.daysAgo <= 6;
}

export function formatSize(size: FrameSize): string {
  return size.label;
}

/** "Passer 175-182 cm" — only shown when the geometry actually supports it. */
export function formatRiderHeight(size: FrameSize): string | undefined {
  if (!size.riderHeight) return undefined;
  const [min, max] = size.riderHeight;
  return `${min}–${max} cm`;
}

export function formatDistance(km: number): string {
  if (km < 1) return "under 1 km væk";
  return `${km} km væk`;
}

export function priceReduction(bike: Bicycle): number | undefined {
  if (!bike.previousPrice || bike.previousPrice <= bike.price) return undefined;
  return Math.round(((bike.previousPrice - bike.price) / bike.previousPrice) * 100);
}

export function bikeTitle(bike: Bicycle): string {
  return `${bike.brand} ${bike.model}`;
}

/**
 * Compact metadata line for cards: size · condition · year.
 * Empty values are dropped rather than rendered as gaps.
 */
export function bikeMetaLine(bike: Bicycle): string {
  return [bike.frameSize.label, conditionLabels[bike.condition], `${bike.year}`]
    .filter(Boolean)
    .join(" · ");
}

export function pluralBikes(count: number): string {
  return count === 1 ? "1 cykel" : `${priceFormatter.format(count)} cykler`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replaceAll("æ", "ae")
    .replaceAll("ø", "oe")
    .replaceAll("å", "aa")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Danish-tolerant normalisation for search: folds æ/ø/å and accents so that
 * "sondergaard", "søndergård" and "Søndergaard" all match each other.
 */
export function normalise(input: string): string {
  return input
    .toLowerCase()
    .replaceAll("æ", "ae")
    .replaceAll("ø", "oe")
    .replaceAll("å", "aa")
    .replaceAll("ö", "oe")
    .replaceAll("ä", "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}
