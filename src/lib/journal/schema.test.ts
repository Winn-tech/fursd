import { describe, expect, it } from "vitest";

import { MOCK_ARTICLES, MOCK_CATEGORIES } from "./mock-articles";
import {
  JournalCategoryInputSchema,
  parseArticle,
  parseCategory,
  readingMinutes,
  slugify,
  truncateWords,
  type RawArticle,
} from "./schema";

const raw = () => structuredClone(MOCK_ARTICLES[0]) as RawArticle;

const categoryEntry = (handle: string, fields: Record<string, string | null>) => ({
  handle,
  fields: Object.entries(fields).map(([key, value]) => ({ key, value })),
});

describe("parseArticle", () => {
  it("accepts every mock article", () => {
    expect(() => MOCK_ARTICLES.map(parseArticle)).not.toThrow();
  });

  it("reads the admin-chosen category and the author", () => {
    const article = parseArticle(raw());
    expect(article.category).toEqual({
      handle: "home-fragrance-guides",
      title: "Home fragrance guides",
      description: "Where to place a bag, how to use it, and how to make a scent last.",
      sortOrder: 1,
    });
    expect(article.author).toBe("FURSD Studio");
  });

  it("does not treat tags as a category", () => {
    const article = parseArticle({ ...raw(), tags: [" Linen ", ""], category: null });
    expect(article.category).toBeNull();
    expect(article.tags).toEqual(["Linen"]);
  });

  it("keeps the story, uncategorised, when its category is incomplete", () => {
    const article = parseArticle({
      ...raw(),
      category: { reference: categoryEntry("broken", { title: "  " }) },
    });
    expect(article.category).toBeNull();
  });

  it("falls back to the body when there is no excerpt", () => {
    const article = parseArticle({ ...raw(), excerpt: null, content: "Short body." });
    expect(article.excerpt).toBe("Short body.");
  });

  it("allows articles with no image or author", () => {
    const article = parseArticle({ ...raw(), image: null, authorV2: null });
    expect(article.author).toBeNull();
  });

  it("rejects an article without a valid date", () => {
    expect(() => parseArticle({ ...raw(), publishedAt: "last week" })).toThrow();
  });
});

describe("parseCategory", () => {
  it("accepts every mock category", () => {
    expect(Object.values(MOCK_CATEGORIES).every((c) => parseCategory(c) !== null)).toBe(true);
  });

  it("treats a missing description and order as empty and 0", () => {
    expect(parseCategory(categoryEntry("rituals", { title: "Rituals" }))).toEqual({
      handle: "rituals",
      title: "Rituals",
      description: null,
      sortOrder: 0,
    });
  });

  it("ignores a non-whole display order", () => {
    expect(parseCategory(categoryEntry("a", { title: "A", sort_order: "2.5" }))?.sortOrder).toBe(0);
  });

  it("rejects a bad handle, a missing title or an over-long title", () => {
    expect(parseCategory(categoryEntry("Not A Handle", { title: "A" }))).toBeNull();
    expect(parseCategory(categoryEntry("a", { title: null }))).toBeNull();
    expect(parseCategory(categoryEntry("a", { title: "x".repeat(61) }))).toBeNull();
    expect(parseCategory("not an object")).toBeNull();
  });
});

describe("JournalCategoryInputSchema (admin form)", () => {
  it("makes the handle from the title when none is given", () => {
    expect(JournalCategoryInputSchema.parse({ title: "  Scent & Space ", handle: "" })).toEqual({
      title: "Scent & Space",
      handle: "scent-and-space",
      description: "",
      sortOrder: 0,
    });
  });

  it("keeps a valid handle and reads the order from a form field", () => {
    const input = JournalCategoryInputSchema.parse({ title: "Guides", handle: "guides", sortOrder: "3" });
    expect(input).toMatchObject({ handle: "guides", sortOrder: 3 });
  });

  it("rejects an empty title, a bad handle or a title with no letters", () => {
    expect(JournalCategoryInputSchema.safeParse({ title: " " }).success).toBe(false);
    expect(JournalCategoryInputSchema.safeParse({ title: "Guides", handle: "Bad Handle" }).success).toBe(false);
    expect(JournalCategoryInputSchema.safeParse({ title: "***" }).success).toBe(false);
    expect(JournalCategoryInputSchema.safeParse({ title: "A", sortOrder: -1 }).success).toBe(false);
  });
});

describe("helpers", () => {
  it("slugifies titles", () => {
    expect(slugify("Home Fragrance Guides")).toBe("home-fragrance-guides");
    expect(slugify("Café & Crème!")).toBe("cafe-and-creme");
  });

  it("rounds reading time to whole minutes, never below one", () => {
    expect(readingMinutes("")).toBe(1);
    expect(readingMinutes("word ".repeat(100))).toBe(1);
    expect(readingMinutes("word ".repeat(660))).toBe(3);
  });

  it("keeps short text and cuts long text at a word boundary", () => {
    expect(truncateWords("  A   short line ")).toBe("A short line");
    expect(truncateWords("one two three four", 10)).toBe("one two…");
    expect(truncateWords("one two, three", 8)).toBe("one two…");
  });
});
