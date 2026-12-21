import type { Product, ScentFamily, Space } from "../shopify/schema";

/**
 * The scent finder: two questions (where, and which mood), answered with the
 * bags that fit best. Runs in the browser on catalogue data from Shopify.
 */

export type Mood = "fresh" | "floral" | "warm" | "calm";

export const MOODS: { id: Mood; label: string; hint: string; families: ScentFamily[] }[] = [
  { id: "fresh", label: "Clean and airy", hint: "Fresh linen, citrus, open windows", families: ["Fresh", "Citrus"] },
  { id: "floral", label: "Soft and floral", hint: "Petals, powder, a garden after rain", families: ["Floral"] },
  { id: "warm", label: "Warm and woody", hint: "Cedar, sandalwood, vanilla, amber", families: ["Woody", "Amber"] },
  { id: "calm", label: "Calm and herbal", hint: "Lavender, chamomile, green leaves", families: ["Herbal"] },
];

export type FinderAnswers = { space: Space | null; mood: Mood | null };

export type FinderResult = {
  products: Product[];
  /** True when every result fits both answers; false means "closest matches". */
  exact: boolean;
};

const familiesFor = (mood: Mood | null) => MOODS.find((m) => m.id === mood)?.families ?? [];

function score(product: Product, answers: FinderAnswers, families: ScentFamily[]) {
  const { spaces, scentFamily } = product.fragrance;
  let total = 0;
  if (answers.space && spaces.includes(answers.space)) total += 2;
  if (scentFamily && families.includes(scentFamily)) total += 2;
  // A light nudge toward the bags customers already love.
  if (product.badge === "Bestseller") total += 0.5;
  return total;
}

/**
 * Ranks the catalogue for the answers. Sold-out bags are never suggested.
 * Ties keep the catalogue's order (best sellers first).
 */
export function findScents(catalogue: Product[], answers: FinderAnswers, limit = 3): FinderResult {
  const families = familiesFor(answers.mood);
  const needed = (answers.space ? 2 : 0) + (answers.mood ? 2 : 0);

  const ranked = catalogue
    .filter((product) => product.availableForSale)
    .map((product, index) => ({ product, index, score: score(product, answers, families) }))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const exactMatches = ranked.filter((r) => Math.floor(r.score) >= needed);
  const pool = exactMatches.length > 0 ? exactMatches : ranked;
  return {
    products: pool.slice(0, limit).map((r) => r.product),
    exact: exactMatches.length > 0,
  };
}
