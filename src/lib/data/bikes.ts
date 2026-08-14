import { catalog, type CatalogEntry } from "@/lib/data/catalog";
import { dealers } from "@/lib/data/dealers";
import { places } from "@/lib/data/places";
import type { Bicycle, Condition, FrameSize, SellerType } from "@/lib/types";

/**
 * Deterministic listing generator.
 *
 * Everything below is pure and seeded, so the same inventory is produced on the
 * server, in the client bundle and across builds. That matters for two reasons:
 * hydration stays consistent, and demoing the prototype twice shows the same
 * marketplace.
 *
 * A real backend replaces this file wholesale — `bikes` is the only export the
 * rest of the app depends on.
 */

/**
 * Fixed reference point for listing dates. Listing age is stored as whole days
 * (`daysAgo`) so relative labels never drift between render passes.
 */
export const DATA_ANCHOR = "2026-08-14T08:00:00.000Z";
const ANCHOR_MS = Date.parse(DATA_ANCHOR);
const CURRENT_YEAR = 2026;

/* --------------------------------------------------------------------- prng */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rng = () => number;

const pick = <T,>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)];
const between = (rng: Rng, min: number, max: number) => min + rng() * (max - min);
const intBetween = (rng: Rng, min: number, max: number) =>
  Math.floor(between(rng, min, max + 1));
const chance = (rng: Rng, p: number) => rng() < p;

/* ------------------------------------------------------------------ pricing */

const conditionFactor: Record<Condition, number> = {
  ny: 1,
  "som-ny": 0.78,
  god: 0.6,
  brugt: 0.44,
  slidt: 0.27,
};

/** Danish sellers price in round hundreds; shops like the .995 ending. */
function roundPrice(value: number, retailStyle: boolean): number {
  if (retailStyle) return Math.max(495, Math.round(value / 1000) * 1000 - 5);
  if (value >= 10000) return Math.round(value / 500) * 500;
  if (value >= 3000) return Math.round(value / 250) * 250;
  return Math.round(value / 50) * 50;
}

/* -------------------------------------------------------------------- prose */

const conditionProse: Record<Condition, string[]> = {
  ny: [
    "Helt ny og usamlet fra kassen — klargjort og køreklar.",
    "Ny cykel, aldrig kørt. Fuld klargøring inkluderet.",
  ],
  "som-ny": [
    "Fremstår som ny. Ingen ridser i lakken og alt fungerer som det skal.",
    "Kørt ganske lidt og har stået tørt hele tiden.",
    "Nærmest ubrugt — den har simpelthen ikke fået de timer den fortjener.",
  ],
  god: [
    "God stand med almindelige brugsspor. Intet der påvirker kørslen.",
    "Velholdt og serviceret løbende. Enkelte små mærker i lakken.",
    "Kører rigtig godt. Der er brugsspor, men ikke noget der generer.",
  ],
  brugt: [
    "Brugt og bærer præg af det, men fungerer fint i hverdagen.",
    "Tydelige brugsspor. Mekanisk er den i orden, kosmetisk er den ikke ny.",
    "Ærligt brugt cykel — den har kørt en del, og det kan man se.",
  ],
  slidt: [
    "Trænger til kærlighed. Sælges billigt til én der gider bruge en weekend på den.",
    "Sælges som projekt. Stellet er fint, men der skal skiftes dele.",
  ],
};

const serviceProse = [
  "Nyserviceret med nye bremseklodser og justeret gear.",
  "Kæde og kassette er skiftet inden for det seneste år.",
  "Har lige været til service — den er klar til at køre.",
  "Nye dæk sat på i foråret.",
];

const privateClosings = [
  "Sælges fordi den ikke bliver brugt nok.",
  "Sælger da jeg er gået op i størrelse.",
  "Vi har fået en bil og har ikke brug for den længere.",
  "Sælges for en ven der er flyttet.",
  "Har købt en ny og har ikke plads til to.",
];

const dealerClosings = [
  "Står klar i butikken — du er velkommen til at kigge forbi og prøve den.",
  "Gennemgået på vores værksted inden salg.",
  "Kan prøvekøres i butikken. Vi hjælper gerne med at finde den rigtige størrelse.",
];

function buildDescription(
  rng: Rng,
  entry: CatalogEntry,
  condition: Condition,
  sellerType: SellerType,
  city: string,
  kmRidden?: number,
): string {
  const lines: string[] = [];

  lines.push(`${entry.brand} ${entry.model} — ${entry.character}.`);
  lines.push(pick(rng, conditionProse[condition]));

  if (kmRidden !== undefined && kmRidden > 0) {
    lines.push(
      `Har kørt ca. ${kmRidden.toLocaleString("da-DK")} km${
        chance(rng, 0.5) ? ` og har altid stået indendørs.` : `.`
      }`,
    );
  }

  if (condition !== "ny" && chance(rng, 0.55)) lines.push(pick(rng, serviceProse));

  if (entry.specs.accessories?.length && chance(rng, 0.6)) {
    lines.push(`Monteret med ${entry.specs.accessories.join(", ").toLowerCase()}.`);
  }

  lines.push(
    sellerType === "privat"
      ? `${pick(rng, privateClosings)} Kan ses og prøves i ${city}.`
      : `${pick(rng, dealerClosings)}`,
  );

  return lines.join(" ");
}

/* ---------------------------------------------------------------- listing id */

function slugify(input: string): string {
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

/* ---------------------------------------------------------------- generation */

function sizeFor(rng: Rng, sizes: FrameSize[]): FrameSize {
  // Middle sizes dominate the real market; pull the distribution toward them.
  if (sizes.length <= 2) return pick(rng, sizes);
  const weights = sizes.map((_, i) => {
    const mid = (sizes.length - 1) / 2;
    return 1 / (1 + Math.abs(i - mid));
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < sizes.length; i++) {
    r -= weights[i];
    if (r <= 0) return sizes[i];
  }
  return sizes[sizes.length - 1];
}

function conditionFor(rng: Rng, sellerType: SellerType, age: number): Condition {
  if (sellerType === "forhandler") {
    if (age <= 1 && chance(rng, 0.45)) return "ny";
    return chance(rng, 0.55) ? "som-ny" : "god";
  }
  if (age <= 1) return chance(rng, 0.4) ? "som-ny" : "god";
  if (age <= 3) return chance(rng, 0.62) ? "god" : chance(rng, 0.7) ? "som-ny" : "brugt";
  return chance(rng, 0.55) ? "god" : chance(rng, 0.75) ? "brugt" : "slidt";
}

function generate(): Bicycle[] {
  const out: Bicycle[] = [];
  let sequence = 0;

  catalog.forEach((entry, entryIndex) => {
    for (let i = 0; i < entry.count; i++) {
      const rng = mulberry32(entryIndex * 9176 + i * 733 + 17);
      sequence += 1;

      const year = pick(rng, entry.years);
      const age = Math.max(0, CURRENT_YEAR - year);
      const size = sizeFor(rng, entry.sizes);

      // Dealers carry roughly 40% of inventory, more of it in the e-bike and
      // cargo categories where people want a shop behind the purchase.
      const dealerBias =
        entry.category === "elcykler" || entry.category === "ladcykler" ? 0.55 : 0.36;
      const sellerType: SellerType = chance(rng, dealerBias) ? "forhandler" : "privat";

      const eligibleDealers = dealers.filter((d) => d.focus.includes(entry.category));
      const dealer =
        sellerType === "forhandler"
          ? pick(rng, eligibleDealers.length ? eligibleDealers : dealers)
          : undefined;

      const place = dealer
        ? places.find((p) => p.postalCode === dealer.postalCode) ?? pick(rng, places)
        : pick(rng, places);

      const condition = conditionFor(rng, sellerType, age);

      const depreciation = condition === "ny" ? 1 : 0.94 ** age;
      const margin = sellerType === "forhandler" ? between(rng, 1.08, 1.2) : 1;
      const jitter = between(rng, 0.92, 1.08);

      let price = roundPrice(
        entry.msrp * conditionFactor[condition] * depreciation * margin * jitter,
        condition === "ny",
      );

      // A minority of listings have had the price lowered. This is the only
      // basis on which the UI is ever allowed to call something a good deal.
      let previousPrice: number | undefined;
      if (chance(rng, condition === "ny" ? 0.22 : 0.16)) {
        previousPrice = roundPrice(price * between(rng, 1.08, 1.25), condition === "ny");
        if (previousPrice <= price) previousPrice = undefined;
      }
      if (condition === "ny" && previousPrice) {
        price = roundPrice(price * 0.99, false);
      }

      const kmRidden =
        condition === "ny"
          ? undefined
          : Math.round(
              intBetween(rng, 300, 2600) * Math.max(1, age) * (entry.category === "racercykler" ? 1.6 : 1),
            );

      // Freshness is skewed toward recent listings, but only ~1 in 9 is new
      // enough for the "Ny annonce" badge — otherwise the badge means nothing.
      const daysAgo = Math.floor(Math.min(119, rng() ** 1.3 * 120));

      const id = `cb-${String(1000 + sequence)}`;
      const slug = slugify(
        `${entry.brand} ${entry.model} ${size.label} ${year} ${id.replace("cb-", "")}`,
      );

      out.push({
        id,
        slug,
        brand: entry.brand,
        model: entry.model,
        year,
        category: entry.category,
        price,
        previousPrice,
        condition,
        frameSize: size,
        place,
        sellerType,
        sellerName: dealer ? dealer.name : privateSellerName(rng),
        dealerSlug: dealer?.slug,
        warrantyMonths:
          dealer && dealer.warrantyMonths && condition !== "slidt"
            ? dealer.warrantyMonths
            : undefined,
        listedAt: new Date(ANCHOR_MS - daysAgo * 86_400_000).toISOString(),
        daysAgo,
        description: buildDescription(rng, entry, condition, sellerType, place.city, kmRidden),
        specs: { ...entry.specs },
        kmRidden,
        paint: pick(rng, entry.paints),
        imageSeed: entryIndex * 31 + i * 7 + 3,
      });
    }
  });

  return out;
}

const firstNames = [
  "Mette", "Jonas", "Sofie", "Anders", "Camilla", "Rasmus", "Line", "Mikkel",
  "Astrid", "Frederik", "Ida", "Lars", "Emma", "Henrik", "Katrine", "Peter",
  "Nanna", "Thomas", "Signe", "Christian",
];

function privateSellerName(rng: Rng): string {
  return pick(rng, firstNames);
}

export const bikes: Bicycle[] = markFeatured(generate());

/**
 * Editorial selection for the homepage: one strong listing per category,
 * preferring bikes in good condition with a complete spec sheet.
 */
function markFeatured(list: Bicycle[]): Bicycle[] {
  const seen = new Set<string>();
  for (const bike of list) {
    if (seen.has(bike.category)) continue;
    if (bike.condition === "brugt" || bike.condition === "slidt") continue;
    if (bike.daysAgo > 45) continue;
    bike.featured = true;
    seen.add(bike.category);
  }
  // Top up to eight cards so the homepage grid is always full.
  for (const bike of list) {
    if (seen.size >= 8) break;
    if (bike.featured) continue;
    if (bike.condition === "slidt") continue;
    bike.featured = true;
    seen.add(`${bike.category}-${bike.id}`);
  }
  return list;
}

export const bikeById = new Map(bikes.map((b) => [b.id, b]));
export const bikeBySlug = new Map(bikes.map((b) => [b.slug, b]));
