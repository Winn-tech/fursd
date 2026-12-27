import { describe, expect, it } from "vitest";

import { groupIntoChapters, numberStories, relatedStories, seasonLabel, toRoman } from "./edition";
import type { Article, JournalCategory } from "./schema";

const cat = (handle: string, sortOrder: number, title = handle): JournalCategory => ({
  handle,
  title,
  description: `About ${title}`,
  sortOrder,
});

const story = (handle: string, category: JournalCategory | null, publishedAt: string): Article => ({
  handle,
  title: handle,
  excerpt: "",
  publishedAt,
  category,
  tags: [],
  image: null,
  author: null,
  readMinutes: 1,
});

describe("groupIntoChapters", () => {
  const guides = cat("guides", 2, "Guides");
  const studio = cat("studio", 1, "Behind the scenes");

  const chapters = groupIntoChapters([
    story("a", guides, "2026-12-01T00:00:00Z"),
    story("b", studio, "2026-10-01T00:00:00Z"),
    story("c", guides, "2026-12-05T00:00:00Z"),
    story("d", null, "2026-12-20T00:00:00Z"),
  ]);

  it("orders chapters by the admin's display order, uncategorised last", () => {
    expect(chapters.map((c) => [c.numeral, c.id, c.title])).toEqual([
      ["I", "studio", "Behind the scenes"],
      ["II", "guides", "Guides"],
      ["III", "notes", "Notes"],
    ]);
  });

  it("carries the category description and lists newest stories first", () => {
    expect(chapters[1].description).toBe("About Guides");
    expect(chapters[1].articles.map((a) => a.handle)).toEqual(["c", "a"]);
    expect(chapters[2].description).toBeNull();
  });

  it("breaks display-order ties alphabetically", () => {
    const ids = groupIntoChapters([
      story("a", cat("zebra", 1, "Zebra"), "2026-10-01T00:00:00Z"),
      story("b", cat("apple", 1, "Apple"), "2026-09-01T00:00:00Z"),
    ]).map((c) => c.id);
    expect(ids).toEqual(["apple", "zebra"]);
  });

  it("never clashes with an admin category called notes", () => {
    const ids = groupIntoChapters([
      story("a", cat("notes", 1, "Notes"), "2026-10-01T00:00:00Z"),
      story("b", null, "2026-09-01T00:00:00Z"),
    ]).map((c) => c.id);
    expect(ids).toEqual(["notes", "notes-2"]);
  });
});

describe("helpers", () => {
  it("writes Roman numerals", () => {
    expect([1, 4, 9, 14, 40, 2026].map(toRoman)).toEqual(["I", "IV", "IX", "XIV", "XL", "MMXXVI"]);
  });

  it("names the season", () => {
    expect(seasonLabel("2026-12-12T09:00:00Z")).toBe("Winter 2026");
    expect(seasonLabel("2026-04-01T00:00:00Z")).toBe("Spring 2026");
    expect(seasonLabel("2026-08-31T23:00:00Z")).toBe("Summer 2026");
  });
});

describe("relatedStories", () => {
  const one = cat("one", 1);
  const two = cat("two", 2);
  const articles = [
    story("a", one, "2026-12-04T00:00:00Z"),
    story("b", one, "2026-12-03T00:00:00Z"),
    story("c", two, "2026-12-02T00:00:00Z"),
    story("d", two, "2026-12-01T00:00:00Z"),
  ];
  const handles = (current: Article, max?: number) =>
    relatedStories(articles, current, max).map((s) => s.article.handle);

  it("numbers stories in the order the Journal shows them", () => {
    expect(numberStories(articles.toReversed()).map((s) => [s.article.handle, s.number])).toEqual([
      ["a", 1], ["b", 2], ["c", 3], ["d", 4],
    ]);
  });

  it("puts the same chapter first, then what follows, wrapping round", () => {
    expect(handles(articles[0])).toEqual(["b", "c", "d"]);
    expect(handles(articles[3])).toEqual(["c", "a", "b"]);
    expect(handles(articles[0], 1)).toEqual(["b"]);
  });

  it("never includes the story itself, and copes with one missing from the list", () => {
    expect(relatedStories([articles[0]], articles[0])).toEqual([]);
    expect(handles(story("old", two, "2020-01-01T00:00:00Z"))).toEqual(["c", "d", "a"]);
  });
});
