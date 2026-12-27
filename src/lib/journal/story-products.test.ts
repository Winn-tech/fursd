import { describe, expect, it } from "vitest";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct } from "../shopify/schema";
import { MOCK_ARTICLES } from "./mock-articles";
import { parseStory } from "./story";
import { productsForStory } from "./story-products";

const products = MOCK_PRODUCTS.map(parseProduct);
const withBody = (contentHtml: string) =>
  parseStory({ ...(MOCK_ARTICLES[0] as object), title: "Untitled", contentHtml });
const handles = (html: string, max?: number) =>
  productsForStory(withBody(html), products, max).map((p) => p.handle);

describe("productsForStory", () => {
  it("ranks linked bags, then linked spaces, then mentioned notes", () => {
    const html = `<p>Rose. <a href="/shop?space=cars">Cars</a> <a href="/products/fresh-cotton">Cotton</a></p>`;
    expect(handles(html, 4)).toEqual(["fresh-cotton", "vanilla-amber", "citrus-grove", "rose-petal"]);
  });

  it("limits how many it returns, and returns none without a match", () => {
    expect(handles(`<p><a href="/shop?space=home">Home</a></p>`)).toHaveLength(3);
    expect(handles("<p>Nothing to see.</p>")).toEqual([]);
  });

  it("leaves out sold-out bags", () => {
    const soldOut = products.map((p) => ({ ...p, availableForSale: p.handle !== "rose-petal" }));
    expect(productsForStory(withBody("<p>Rose</p>"), soldOut)).toEqual([]);
  });
});
