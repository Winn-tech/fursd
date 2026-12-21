import { describe, expect, it } from "vitest";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct, type Product } from "../shopify/schema";
import {
  applyShopQuery,
  facetCounts,
  isFiltered,
  parseShopQuery,
  shopHref,
  type ShopQuery,
} from "./filters";

const catalogue = (): Product[] => MOCK_PRODUCTS.map(parseProduct);
const ALL: ShopQuery = { space: null, scent: null, sort: "best-selling" };
const price = (p: Product) => Number(p.fromPrice.amount);

describe("parseShopQuery", () => {
  it("reads space, scent and sort in any case", () => {
    expect(parseShopQuery({ space: "Cars", scent: "WOODY", sort: "price-asc" })).toEqual({
      space: "cars",
      scent: "Woody",
      sort: "price-asc",
    });
  });

  it("ignores unknown values instead of failing", () => {
    expect(parseShopQuery({ space: "garage", scent: "smoky", sort: "random" })).toEqual(ALL);
    expect(parseShopQuery({})).toEqual(ALL);
  });

  it("uses the first value when a parameter repeats", () => {
    expect(parseShopQuery({ space: ["drawers", "cars"] }).space).toBe("drawers");
  });
});

describe("shopHref", () => {
  it("leaves out defaults", () => {
    expect(shopHref(ALL)).toBe("/shop");
    expect(shopHref(ALL, { space: "cars" })).toBe("/shop?space=cars");
  });

  it("keeps the other filters when one changes", () => {
    const query: ShopQuery = { space: "closets", scent: "Woody", sort: "name" };
    expect(shopHref(query, { scent: null })).toBe("/shop?space=closets&sort=name");
    expect(shopHref(query, { sort: "best-selling" })).toBe("/shop?space=closets&scent=woody");
  });

  it("round-trips through parseShopQuery", () => {
    const query: ShopQuery = { space: "home", scent: "Amber", sort: "price-desc" };
    const params = Object.fromEntries(new URL(shopHref(query), "http://x").searchParams);
    expect(parseShopQuery(params)).toEqual(query);
  });
});

describe("applyShopQuery", () => {
  it("shows everything when nothing is chosen", () => {
    expect(applyShopQuery(catalogue(), ALL)).toHaveLength(catalogue().length);
    expect(isFiltered(ALL)).toBe(false);
  });

  it("filters by space and scent together", () => {
    const result = applyShopQuery(catalogue(), { ...ALL, space: "closets", scent: "Woody" });
    expect(result.length).toBeGreaterThan(0);
    for (const product of result) {
      expect(product.fragrance.spaces).toContain("closets");
      expect(product.fragrance.scentFamily).toBe("Woody");
    }
  });

  it("sorts by price both ways", () => {
    const up = applyShopQuery(catalogue(), { ...ALL, sort: "price-asc" }).map(price);
    const down = applyShopQuery(catalogue(), { ...ALL, sort: "price-desc" }).map(price);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    expect(down).toEqual([...down].sort((a, b) => b - a));
  });

  it("keeps best-seller order and moves sold-out bags last", () => {
    const products = catalogue();
    products[0] = { ...products[0], availableForSale: false };
    const result = applyShopQuery(products, ALL);
    expect(result.at(-1)?.id).toBe(products[0].id);
    expect(result.slice(0, -1).map((p) => p.id)).toEqual(products.slice(1).map((p) => p.id));
  });

  it("does not change the list it was given", () => {
    const products = catalogue();
    const ids = products.map((p) => p.id);
    applyShopQuery(products, { ...ALL, sort: "name" });
    expect(products.map((p) => p.id)).toEqual(ids);
  });
});

describe("facetCounts", () => {
  it("counts each side against the other filter", () => {
    const products = catalogue();
    const query: ShopQuery = { ...ALL, space: "cars" };
    const counts = facetCounts(products, query);

    // Scent counts only include car bags.
    const carBags = products.filter((p) => p.fragrance.spaces.includes("cars"));
    expect(counts.allScents).toBe(carBags.length);
    // Space counts ignore the chosen space itself.
    expect(counts.allSpaces).toBe(products.length);
    expect(counts.spaces.cars).toBe(carBags.length);
  });
});
