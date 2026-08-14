import type { BikeQuery, CategorySlug } from "@/lib/types";

/**
 * The recommendation engine behind "Hjælp mig med at vælge".
 *
 * The mapping is intentionally simple and fully inspectable: purpose sets the
 * candidate categories, priority re-weights them, budget and height become
 * hard filters. The result page shows the user *why* it recommended what it
 * did — a black box would not earn any trust here.
 */

export type PurposeId =
  | "pendling"
  | "motion"
  | "lange-ture"
  | "natur"
  | "boern"
  | "hverdag";

export type PriorityId =
  | "komfort"
  | "fart"
  | "lav-pris"
  | "lav-vedligehold"
  | "alsidighed";

export type BudgetId = "under-5" | "5-10" | "10-20" | "20-35" | "over-35";
export type HeightId = "under-160" | "160-170" | "170-180" | "180-190" | "over-190" | "ved-ikke";

export interface FinderAnswers {
  formaal?: PurposeId;
  prioritet?: PriorityId;
  budget?: BudgetId;
  hoejde?: HeightId;
}

export const purposes: { id: PurposeId; title: string; description: string }[] = [
  { id: "pendling", title: "Pendling", description: "Til og fra arbejde eller studie" },
  { id: "motion", title: "Motion", description: "Træning og kondition" },
  { id: "lange-ture", title: "Lange ture", description: "Weekendture og ferier på cykel" },
  { id: "natur", title: "Natur og skov", description: "Grusveje, spor og terræn" },
  { id: "boern", title: "Transport af børn", description: "Institution, indkøb og familie" },
  { id: "hverdag", title: "Almindelig hverdag", description: "Indkøb, byture og korte afstande" },
];

export const priorities: { id: PriorityId; title: string; description: string }[] = [
  { id: "komfort", title: "Komfort", description: "Behagelig at sidde på i lang tid" },
  { id: "fart", title: "Fart", description: "Let og hurtig" },
  { id: "lav-pris", title: "Lav pris", description: "Mest cykel for pengene" },
  { id: "lav-vedligehold", title: "Lav vedligeholdelse", description: "Skal bare virke" },
  { id: "alsidighed", title: "Alsidighed", description: "Skal kunne lidt af det hele" },
];

export const budgets: { id: BudgetId; title: string; min?: number; max?: number }[] = [
  { id: "under-5", title: "Under 5.000 kr.", max: 5000 },
  { id: "5-10", title: "5.000–10.000 kr.", min: 5000, max: 10000 },
  { id: "10-20", title: "10.000–20.000 kr.", min: 10000, max: 20000 },
  { id: "20-35", title: "20.000–35.000 kr.", min: 20000, max: 35000 },
  { id: "over-35", title: "Over 35.000 kr.", min: 35000 },
];

export const heights: { id: HeightId; title: string; sizes: string[] }[] = [
  { id: "under-160", title: "Under 160 cm", sizes: ["49 cm", "48 cm", "XS", "S"] },
  { id: "160-170", title: "160–170 cm", sizes: ["52 cm", "S", "XS"] },
  { id: "170-180", title: "170–180 cm", sizes: ["54 cm", "55 cm", "56 cm", "M"] },
  { id: "180-190", title: "180–190 cm", sizes: ["58 cm", "L"] },
  { id: "over-190", title: "Over 190 cm", sizes: ["61 cm", "XL"] },
  { id: "ved-ikke", title: "Det ved jeg ikke", sizes: [] },
];

/** Base affinity of each purpose for each category. */
const purposeWeights: Record<PurposeId, Partial<Record<CategorySlug, number>>> = {
  pendling: { citybikes: 8, elcykler: 9, gravelcykler: 5 },
  motion: { racercykler: 9, gravelcykler: 7, mountainbikes: 6 },
  "lange-ture": { gravelcykler: 9, racercykler: 6, elcykler: 5 },
  natur: { mountainbikes: 9, gravelcykler: 7 },
  boern: { ladcykler: 10, bornecykler: 6, elcykler: 4 },
  hverdag: { citybikes: 9, elcykler: 6, bornecykler: 3 },
};

/** How the stated priority nudges those weights. */
const priorityWeights: Record<PriorityId, Partial<Record<CategorySlug, number>>> = {
  komfort: { citybikes: 3, elcykler: 3, gravelcykler: 2, racercykler: -2 },
  fart: { racercykler: 4, gravelcykler: 2, elcykler: -1, ladcykler: -3 },
  "lav-pris": { citybikes: 3, bornecykler: 2, elcykler: -3, ladcykler: -3 },
  "lav-vedligehold": { citybikes: 4, elcykler: 2, mountainbikes: -2 },
  alsidighed: { gravelcykler: 4, citybikes: 2, elcykler: 1, racercykler: -2 },
};

export interface Recommendation {
  categories: CategorySlug[];
  query: BikeQuery;
  /** Plain-language reasons, shown to the user alongside the results. */
  reasons: string[];
  sizes: string[];
}

export function isComplete(answers: FinderAnswers): boolean {
  return Boolean(answers.formaal && answers.prioritet && answers.budget && answers.hoejde);
}

export function recommend(answers: FinderAnswers): Recommendation {
  const scores = new Map<CategorySlug, number>();

  const add = (weights: Partial<Record<CategorySlug, number>>) => {
    for (const [slug, weight] of Object.entries(weights)) {
      const key = slug as CategorySlug;
      scores.set(key, (scores.get(key) ?? 0) + (weight ?? 0));
    }
  };

  if (answers.formaal) add(purposeWeights[answers.formaal]);
  if (answers.prioritet) add(priorityWeights[answers.prioritet]);

  const ranked = [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([slug]) => slug);

  // Two categories keeps the result focused while still leaving a real choice.
  const categories = ranked.slice(0, 2);

  const budget = budgets.find((entry) => entry.id === answers.budget);
  const height = heights.find((entry) => entry.id === answers.hoejde);

  const reasons: string[] = [];
  const purpose = purposes.find((p) => p.id === answers.formaal);
  const priority = priorities.find((p) => p.id === answers.prioritet);

  if (purpose && categories.length) {
    reasons.push(
      `Du skal bruge cyklen til ${purpose.title.toLowerCase()}, og det peger på ${categories
        .map(categoryLabelFor)
        .join(" og ")}.`,
    );
  }
  if (priority) {
    reasons.push(`Du prioriterer ${priority.title.toLowerCase()} — det er vægtet i rækkefølgen.`);
  }
  if (budget) {
    reasons.push(`Vi viser kun cykler i dit budget: ${budget.title.toLowerCase()}.`);
  }
  if (height && height.sizes.length) {
    reasons.push(
      `Med din højde passer stelstørrelse ${height.sizes.slice(0, 3).join(", ")} typisk bedst.`,
    );
  } else {
    reasons.push(
      "Du sprang højden over, så vi viser alle størrelser. Du kan altid filtrere bagefter.",
    );
  }

  return {
    categories,
    sizes: height?.sizes ?? [],
    reasons,
    query: {
      category: categories.length ? categories : undefined,
      minPrice: budget?.min,
      maxPrice: budget?.max,
      size: height?.sizes.length ? height.sizes : undefined,
      sort: "relevans",
    },
  };
}

const labels: Record<CategorySlug, string> = {
  elcykler: "elcykler",
  gravelcykler: "gravelcykler",
  racercykler: "racercykler",
  mountainbikes: "mountainbikes",
  citybikes: "citybikes",
  ladcykler: "ladcykler",
  bornecykler: "børnecykler",
};

function categoryLabelFor(slug: CategorySlug): string {
  return labels[slug];
}
