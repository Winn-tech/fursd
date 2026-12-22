import { describe, expect, it } from "vitest";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct } from "../shopify/schema";
import { orderStories, toStory } from "./stories";

const products = MOCK_PRODUCTS.map(parseProduct);

describe("new arrival cards", () => {
  it("builds a card from the Shopify product alone", () => {
    const story = toStory(products[0]);
    expect(story.handle).toBe(products[0].handle);
    expect(story.title).toBe(products[0].title);
    expect(story.packs.length).toBe(products[0].variants.length);
    expect(story.soldOut).toBe(!products[0].availableForSale);
  });

  it("says From when pack prices differ", () => {
    const multi = products.find((p) => new Set(p.variants.map((v) => v.price.amount)).size > 1)!;
    expect(toStory(multi).price.startsWith("From ")).toBe(true);
  });

  it("keeps the newest-first order and puts sold-out bags last", () => {
    const stories = products.map(toStory);
    stories[0] = { ...stories[0], soldOut: true };
    const ordered = orderStories(stories);
    expect(ordered.at(-1)!.id).toBe(stories[0].id);
    expect(ordered.slice(0, -1).map((s) => s.id)).toEqual(stories.slice(1).map((s) => s.id));
  });
});
