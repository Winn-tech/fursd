import { describe, expect, it } from "vitest";

import { parseStory } from "../journal/story";
import {
  isInSiteMenu,
  plainText,
  resolvePublishedAt,
  storyState,
  StoryInputSchema,
  toStorefrontArticle,
  type AdminStory,
} from "./journal-schema";

const NOW = new Date("2026-12-27T15:30:00.000Z");

const input = {
  title: " Notes on vetiver ",
  handle: "notes-on-vetiver",
  excerpt: "",
  html: "<p>Green &amp; dry.</p>",
  status: "published",
  publishDate: "",
  categoryHandle: "",
  author: "",
  seoTitle: "",
  seoDescription: "",
};

const story: AdminStory = {
  ...StoryInputSchema.parse(input),
  id: "gid://shopify/Article/1",
  publishedAt: null,
  updatedAt: NOW.toISOString(),
};

describe("StoryInputSchema", () => {
  it("trims the title and reads an empty category as none", () => {
    expect(StoryInputSchema.parse(input)).toMatchObject({ title: "Notes on vetiver", categoryHandle: null });
  });

  it("needs words to publish, but not to save a draft", () => {
    const empty = { ...input, html: "<p>&nbsp;</p><p></p>" };
    expect(StoryInputSchema.safeParse(empty).error?.issues[0].path).toEqual(["html"]);
    expect(StoryInputSchema.safeParse({ ...empty, status: "draft" }).success).toBe(true);
  });

  it.each(["2026-02-30", "27/12/2026", "soon"])("rejects the date %s", (publishDate) => {
    expect(StoryInputSchema.safeParse({ ...input, publishDate }).success).toBe(false);
  });

  it("rejects web addresses with spaces or slashes", () => {
    expect(StoryInputSchema.safeParse({ ...input, handle: "notes/on vetiver" }).success).toBe(false);
  });
});

describe("resolvePublishedAt", () => {
  it("publishes now when no date is chosen, and leaves drafts undated", () => {
    expect(resolvePublishedAt({ status: "published", publishDate: "" }, null, NOW)).toBe(NOW.toISOString());
    expect(resolvePublishedAt({ status: "draft", publishDate: "" }, null, NOW)).toBeNull();
  });

  it("keeps the original time when the date is unchanged", () => {
    const original = "2026-12-12T07:15:00Z";
    expect(resolvePublishedAt({ status: "published", publishDate: "2026-12-12" }, original, NOW)).toBe(original);
  });

  it("reads today as now, so a story published today is never left scheduled", () => {
    const early = new Date("2026-12-27T01:00:00.000Z");
    const at = resolvePublishedAt({ status: "published", publishDate: "2026-12-27" }, null, early);
    expect(storyState({ status: "published", publishedAt: at }, early.getTime())).toBe("published");
  });

  it("schedules a future date", () => {
    const at = resolvePublishedAt({ status: "published", publishDate: "2027-01-05" }, null, NOW);
    expect(storyState({ status: "published", publishedAt: at }, NOW.getTime())).toBe("scheduled");
    expect(storyState({ status: "draft", publishedAt: at }, NOW.getTime())).toBe("draft");
  });
});

describe("toStorefrontArticle", () => {
  it("produces what the story page reads", () => {
    const category = { handle: "scent-stories", title: "Scent stories", description: null, sortOrder: 2 };
    const parsed = parseStory(toStorefrontArticle(story, category, NOW));
    expect(parsed).toMatchObject({ title: "Notes on vetiver", excerpt: "Green & dry.", author: null, category });
    expect(parsed.publishedAt).toBe(NOW.toISOString());
  });
});

it("reads plain text from a post", () => {
  expect(plainText("<h2>Fresh</h2><p>Linen&nbsp;&amp; cedar</p>")).toBe("Fresh Linen & cedar");
});

it("knows which categories the site menu links to", () => {
  expect(isInSiteMenu("behind-the-scenes")).toBe(true);
  expect(isInSiteMenu("rituals")).toBe(false);
});
