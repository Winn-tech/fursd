import { describe, expect, it } from "vitest";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct } from "../shopify/schema";
import { cardsFor, MAX_CHAT_CARDS, toChatCard } from "./cards";
import { productHandles } from "./links";

const catalogue = MOCK_PRODUCTS.map(parseProduct);

describe("productHandles", () => {
  it("lists linked products in order, once each, up to the limit", () => {
    const reply =
      "Try [Cedar & Linen](/products/cedar-and-linen) or [Fresh Cotton](/products/fresh-cotton). " +
      "[Cedar & Linen](/products/cedar-and-linen) again, [all bags](/shop), " +
      "[Rose Petal](/products/rose-petal) and [Citrus Grove](/products/citrus-grove).";
    expect(productHandles(reply, MAX_CHAT_CARDS)).toEqual(["cedar-and-linen", "fresh-cotton", "rose-petal"]);
  });

  it("ignores products only named, not linked", () => {
    expect(productHandles("Cedar & Linen is lovely.", 3)).toEqual([]);
  });
});

describe("cardsFor", () => {
  it("builds cards from Shopify data in the order asked, skipping unknown handles", () => {
    const cards = cardsFor(catalogue, ["fresh-cotton", "made-up-bag", "cedar-and-linen"]);
    expect(cards.map((c) => c.handle)).toEqual(["fresh-cotton", "cedar-and-linen"]);
  });

  it("shows 'From' only when pack prices differ", () => {
    const multi = catalogue.find((p) => p.handle === "cedar-and-linen")!;
    const single = catalogue.find((p) => p.handle === "citrus-grove")!;
    expect(toChatCard(multi).price).toBe("From $18.00");
    expect(toChatCard(single).price).toBe("$14.00");
  });

  it("carries the badge, sold-out state and at most two notes", () => {
    const card = toChatCard({ ...catalogue[0], availableForSale: false });
    expect(card.soldOut).toBe(true);
    expect(card.badge).toBe(catalogue[0].badge);
    expect(card.notes.length).toBeLessThanOrEqual(2);
  });
});
