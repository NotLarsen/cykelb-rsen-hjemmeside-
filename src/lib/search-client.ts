import { normalise } from "@/lib/format";
import type { Suggestion } from "@/lib/repository";

const rank: Record<Suggestion["kind"], number> = {
  maerke: 0,
  model: 1,
  kategori: 2,
  sted: 3,
};

/**
 * Client-side suggestion matching over the seed index.
 *
 * Prefix matches outrank substring matches so typing "trek" surfaces the brand
 * before "Cannondale Trail". Danish folding is handled by `normalise`, so
 * "racer", "Racercykler" and "racercykler" all behave the same.
 */
export function filterSuggestions(
  seeds: Suggestion[],
  input: string,
  limit = 7,
): Suggestion[] {
  const q = normalise(input);
  if (q.length < 1) return [];

  const scored: { seed: Suggestion; score: number }[] = [];

  for (const seed of seeds) {
    const label = normalise(seed.label);
    if (label.startsWith(q)) scored.push({ seed, score: 0 });
    else if (label.includes(q)) scored.push({ seed, score: 1 });
    else if (label.split(" ").some((word) => word.startsWith(q))) {
      scored.push({ seed, score: 2 });
    }
  }

  return scored
    .sort(
      (a, b) =>
        a.score - b.score ||
        rank[a.seed.kind] - rank[b.seed.kind] ||
        a.seed.label.length - b.seed.label.length,
    )
    .slice(0, limit)
    .map((entry) => entry.seed);
}
