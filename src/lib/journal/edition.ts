import type { Article } from "./schema";

/** Chapter for stories the admin has not given a category. Always last. */
export const UNCATEGORISED_CHAPTER = { id: "notes", title: "Notes" } as const;

export type Chapter = {
  /** URL fragment: the category's handle, e.g. /journal#home-fragrance-guides. */
  id: string;
  title: string;
  /** The admin's description of the category, if any. */
  description: string | null;
  numeral: string;
  articles: Article[];
};

const NUMERALS: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

export function toRoman(value: number): string {
  let rest = Math.max(1, Math.floor(value));
  let result = "";
  for (const [amount, numeral] of NUMERALS) {
    while (rest >= amount) {
      result += numeral;
      rest -= amount;
    }
  }
  return result;
}

/**
 * Groups stories into chapters by their admin-created category, in the
 * admin's display order (then alphabetically). Stories without a category
 * form a final "Notes" chapter. Within a chapter, newest stories come first.
 */
export function groupIntoChapters(articles: Article[]): Chapter[] {
  const groups = new Map<string, Article[]>();
  const uncategorised: Article[] = [];
  for (const article of articles) {
    if (!article.category) {
      uncategorised.push(article);
      continue;
    }
    const group = groups.get(article.category.handle);
    if (group) group.push(article);
    else groups.set(article.category.handle, [article]);
  }

  const newestFirst = (list: Article[]) =>
    list.toSorted((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

  const ordered = [...groups.values()]
    .map(newestFirst)
    .sort((a, b) => {
      const [ca, cb] = [a[0].category!, b[0].category!];
      return ca.sortOrder - cb.sortOrder || ca.title.localeCompare(cb.title);
    })
    .map((list) => ({
      id: list[0].category!.handle,
      title: list[0].category!.title,
      description: list[0].category!.description,
      articles: list,
    }));

  if (uncategorised.length > 0) {
    // Avoid clashing with an admin category that uses the same handle.
    const taken = new Set(ordered.map((c) => c.id));
    let id: string = UNCATEGORISED_CHAPTER.id;
    for (let n = 2; taken.has(id); n++) id = `${UNCATEGORISED_CHAPTER.id}-${n}`;
    ordered.push({ id, title: UNCATEGORISED_CHAPTER.title, description: null, articles: newestFirst(uncategorised) });
  }

  return ordered.map((chapter, i) => ({ ...chapter, numeral: toRoman(i + 1) }));
}

/** A story with its running number in the edition ("Nº 03"), as on /journal. */
export type NumberedArticle = { article: Article; number: number };

/** Every story in the order the Journal page shows them, numbered from 1. */
export function numberStories(articles: Article[]): NumberedArticle[] {
  return groupIntoChapters(articles)
    .flatMap((chapter) => chapter.articles)
    .map((article, i) => ({ article, number: i + 1 }));
}

/**
 * What to read after a story: the rest of its chapter first, then the stories
 * that follow it in the edition, starting again from the top.
 */
export function relatedStories(articles: Article[], current: Article, max = 3): NumberedArticle[] {
  const all = numberStories(articles);
  const at = all.findIndex(({ article }) => article.handle === current.handle);
  const following = [...all.slice(at + 1), ...all.slice(0, Math.max(at, 0))];
  const sameChapter = ({ article }: NumberedArticle) => article.category?.handle === current.category?.handle;
  return [...following.filter(sameChapter), ...following.filter((s) => !sameChapter(s))].slice(0, max);
}

const SEASONS = ["Winter", "Winter", "Spring", "Spring", "Spring", "Summer", "Summer", "Summer", "Autumn", "Autumn", "Autumn", "Winter"];

/** "Winter 2026", from a date (northern-hemisphere seasons, UTC). */
export function seasonLabel(isoDate: string): string {
  const date = new Date(isoDate);
  return `${SEASONS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
