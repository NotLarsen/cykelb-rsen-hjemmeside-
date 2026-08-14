/**
 * Domain model for the Cykelbørsen marketplace.
 *
 * These types describe the shape the UI consumes. The mock data in
 * `src/lib/data` produces exactly this shape, so replacing it with a real
 * backend means swapping the module in `src/lib/repository.ts` — no component
 * needs to change.
 */

export type CategorySlug =
  | "elcykler"
  | "gravelcykler"
  | "racercykler"
  | "mountainbikes"
  | "citybikes"
  | "ladcykler"
  | "bornecykler";

/** Condition ladder, ordered best → worst. */
export type Condition = "ny" | "som-ny" | "god" | "brugt" | "slidt";

export type SellerType = "forhandler" | "privat";

export interface Place {
  city: string;
  region: string;
  postalCode: string;
  lat: number;
  lng: number;
}

export interface FrameSize {
  /** What the seller wrote: "56 cm", "M", "20 tommer". */
  label: string;
  /** Normalised centimetres where the category uses cm sizing. */
  cm?: number;
  /** Letter size where the category uses S/M/L. */
  letter?: "XS" | "S" | "M" | "L" | "XL";
  /** Wheel diameter in inches — how children's bikes are actually sized. */
  wheelInches?: number;
  /** Recommended rider height range in cm, when the geometry supports it. */
  riderHeight?: [number, number];
}

export interface BikeSpecs {
  frameMaterial?: "Aluminium" | "Kulfiber" | "Stål" | "Titanium";
  groupset?: string;
  gears?: number;
  gearSystem?: "Kædegear" | "Navgear" | "Elektronisk gear" | "Remtræk";
  brakes?: "Hydrauliske skivebremser" | "Mekaniske skivebremser" | "Fælgbremser" | "Fodbremse";
  wheelSize?: string;
  tyreWidth?: number;
  suspension?: "Ingen" | "Forgaffel" | "Fuld affjedring";
  weightKg?: number;
  motorBrand?: string;
  motorPosition?: "Midtermotor" | "Forhjulsmotor" | "Baghjulsmotor";
  batteryWh?: number;
  rangeKm?: number;
  wheelCount?: 2 | 3;
  childSeats?: number;
  accessories?: string[];
}

export interface Bicycle {
  id: string;
  slug: string;
  brand: string;
  model: string;
  year: number;
  category: CategorySlug;

  /** Asking price in DKK. */
  price: number;
  /** Previous asking price, when the seller has lowered it. */
  previousPrice?: number;

  condition: Condition;
  frameSize: FrameSize;
  place: Place;

  sellerType: SellerType;
  sellerName: string;
  /** Set when `sellerType === "forhandler"`. */
  dealerSlug?: string;
  /** Only set when the dealer actually offers one. Never inferred. */
  warrantyMonths?: number;

  /** ISO date, used for structured data and sorting. */
  listedAt: string;
  /**
   * Age of the listing in whole days. Stored rather than derived so that
   * server and client always render the same "for 3 dage siden" label.
   */
  daysAgo: number;
  description: string;
  specs: BikeSpecs;

  /** Distance ridden, for used bikes where the seller reported it. */
  kmRidden?: number;

  /** Drives the generated imagery. Hex. */
  paint: string;
  /** Seeds deterministic variation in the generated imagery. */
  imageSeed: number;

  /** Editorially selected for the homepage. */
  featured?: boolean;
}

export interface Dealer {
  slug: string;
  name: string;
  city: string;
  region: string;
  postalCode: string;
  /** Short line describing what they actually do. */
  specialty: string;
  /** Categories they carry, used to filter their profile. */
  focus: CategorySlug[];
  since: number;
  /** Two-letter monogram used in place of a logo asset. */
  monogram: string;
  brandColor: string;
  /** Months of warranty offered on their used bikes, when they offer it. */
  warrantyMonths?: number;
}

export interface Category {
  slug: CategorySlug;
  /** Plural, used as page titles: "Elcykler". */
  name: string;
  /** Singular, used inline: "elcykel". */
  singular: string;
  tagline: string;
  description: string;
  /** Long-form copy for the SEO landing page. */
  intro: string;
  /** Which extra filters this category unlocks. */
  filters: FilterKey[];
}

export interface UseCase {
  slug: string;
  title: string;
  description: string;
  /** Where the card navigates to. */
  href: string;
  categories: CategorySlug[];
  accent: string;
}

export interface Guide {
  slug: string;
  title: string;
  excerpt: string;
  /** Reading time in minutes. */
  minutes: number;
  topic: string;
  /** Rendered as sequential sections on the article page. */
  body: { heading: string; paragraphs: string[]; list?: string[] }[];
  related?: CategorySlug[];
}

/* ------------------------------------------------------------------ search */

export type FilterKey =
  | "pris"
  | "kategori"
  | "maerke"
  | "stelstoerrelse"
  | "stand"
  | "sted"
  | "saelger"
  | "stelmateriale"
  | "gruppesaet"
  | "vaegt"
  | "bremser"
  | "gearsystem"
  | "affjedring"
  | "hjulstoerrelse"
  | "daekbredde"
  | "motorplacering"
  | "motormaerke"
  | "batteri"
  | "hjulantal"
  | "boernesaeder"
  | "tilbehoer";

export type SortKey =
  | "relevans"
  | "nyeste"
  | "pris-lav"
  | "pris-hoej"
  | "afstand";

export interface BikeQuery {
  q?: string;
  category?: CategorySlug[];
  brand?: string[];
  minPrice?: number;
  maxPrice?: number;
  condition?: Condition[];
  sellerType?: SellerType[];
  size?: string[];
  /** Postal code the radius is measured from. */
  near?: string;
  radiusKm?: number;
  frameMaterial?: string[];
  groupset?: string[];
  brakes?: string[];
  gearSystem?: string[];
  suspension?: string[];
  wheelSize?: string[];
  motorPosition?: string[];
  motorBrand?: string[];
  minBattery?: number;
  maxWeight?: number;
  wheelCount?: number[];
  sort?: SortKey;
  page?: number;
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export interface SearchResult {
  items: Bicycle[];
  total: number;
  page: number;
  pageCount: number;
  /** Distance in km from `near`, keyed by bike id. */
  distances?: Record<string, number>;
}
