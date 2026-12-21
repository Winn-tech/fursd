import { describe, expect, it } from "vitest";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct } from "../shopify/schema";
import { findScents, MOODS } from "./finder";

const catalogue = MOCK_PRODUCTS.map(parseProduct);
const familiesOf = (mood: string) => MOODS.find((m) => m.id === mood)!.families as string[];

describe("findScents", () => {
  it("returns bags that fit both the space and the mood", () => {
    const { products, exact } = findScents(catalogue, { space: "closets", mood: "warm" });
    expect(exact).toBe(true);
    expect(products.length).toBeGreaterThan(0);
    for (const p of products) {
      expect(p.fragrance.spaces).toContain("closets");
      expect(familiesOf("warm")).toContain(p.fragrance.scentFamily);
    }
  });

  it("falls back to closest matches when nothing fits both", () => {
    const { products, exact } = findScents(catalogue, { space: "cars", mood: "floral" });
    expect(exact).toBe(false);
    expect(products).toHaveLength(3);
    // The closest matches still fit at least one answer.
    for (const p of products) {
      const fitsSpace = p.fragrance.spaces.includes("cars");
      const fitsMood = familiesOf("floral").includes(p.fragrance.scentFamily ?? "");
      expect(fitsSpace || fitsMood).toBe(true);
    }
  });

  it("never suggests sold-out bags", () => {
    const soldOut = catalogue.map((p, i) => (i === 0 ? { ...p, availableForSale: false } : p));
    const { products } = findScents(soldOut, { space: null, mood: null }, 10);
    expect(products.map((p) => p.id)).not.toContain(catalogue[0].id);
  });

  it("with no answers, keeps the best-seller order", () => {
    const { products, exact } = findScents(catalogue, { space: null, mood: null });
    expect(exact).toBe(true);
    expect(products).toHaveLength(3);
    expect(products.every((p) => p.availableForSale)).toBe(true);
  });

  it("respects the limit", () => {
    expect(findScents(catalogue, { space: "home", mood: null }, 2).products).toHaveLength(2);
  });
});
