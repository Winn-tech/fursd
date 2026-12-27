import { describe, expect, it } from "vitest";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct } from "../shopify/schema";
import { buildSampleBag, readSampleLines, setSampleQuantity } from "./sample-bag";
import { EMPTY_BAG } from "./schema";

const products = MOCK_PRODUCTS.map(parseProduct);
const [first, second] = [products[0].variants[0], products[1].variants[1]];

describe("sample bag", () => {
  it("treats a missing, broken or tampered cookie as empty", () => {
    for (const cookie of [undefined, "", "{", "{}", '[{"id":"a","quantity":-1}]', '[{"id":"a","quantity":1000}]']) {
      expect(readSampleLines(cookie)).toEqual([]);
    }
    expect(readSampleLines('[{"id":"a","quantity":2}]')).toEqual([{ id: "a", quantity: 2 }]);
  });

  it("adds, changes, caps and removes lines", () => {
    const one = setSampleQuantity([], "a", 1);
    expect(one).toEqual([{ id: "a", quantity: 1 }]);
    expect(setSampleQuantity(one, "a", 500)).toEqual([{ id: "a", quantity: 99 }]);
    expect(setSampleQuantity(one, "a", 0)).toEqual([]);
  });

  it("prices lines from the catalogue and never offers checkout", () => {
    const bag = buildSampleBag(
      [{ id: first.id, quantity: 3 }, { id: second.id, quantity: 1 }, { id: "gone", quantity: 5 }],
      products,
    );
    expect(bag.lines.map((l) => [l.title, l.pack, l.total.amount])).toEqual([
      ["Cedar & Linen", "Single bag", "54.00"],
      ["Lavender Dusk", "Set of 3", "42.00"],
    ]);
    expect(bag).toMatchObject({ totalQuantity: 4, subtotal: { amount: "96.00", currencyCode: "USD" }, checkoutUrl: null });
  });

  it("is empty when nothing in it exists any more", () => {
    expect(buildSampleBag([{ id: "gone", quantity: 1 }], products)).toBe(EMPTY_BAG);
  });
});
