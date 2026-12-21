import { describe, expect, it } from "vitest";

import { productJsonLd, serializeJsonLd } from "./schema-org";
import { MOCK_PRODUCTS } from "./shopify/mock-products";
import {
  badgeFromTags,
  parseList,
  parseProduct,
  parseRating,
  type RawProduct,
} from "./shopify/schema";
import { ContactFormSchema, NewsletterFormSchema } from "./validation/forms";

const raw = () => structuredClone(MOCK_PRODUCTS[0]) as RawProduct;

const withMeta = (fields: Record<string, string | null>) => {
  const input = raw();
  input.fragranceMetafields = Object.entries(fields).map(([key, value]) =>
    value === null ? null : { key, value },
  );
  return input;
};

describe("parseProduct", () => {
  it("accepts every mock product", () => {
    expect(() => MOCK_PRODUCTS.map(parseProduct)).not.toThrow();
  });

  it("flattens Storefront nodes and reads the fragrance metafields", () => {
    const product = parseProduct(raw());
    expect(product.handle).toBe("cedar-and-linen");
    expect(product.fromPrice).toEqual({ amount: "18.00", currencyCode: "USD" });
    expect(product.variants.map((v) => v.title)).toEqual(["Single bag", "Set of 3"]);
    expect(product.fragrance).toEqual({
      scentFamily: "Woody",
      notes: ["Cedarwood", "Fresh Linen", "White Musk"],
      spaces: ["closets", "drawers"],
      longevity: null,
    });
  });

  it("treats missing metafields as empty", () => {
    const product = parseProduct(withMeta({ a: null, b: null }));
    expect(product.fragrance).toEqual({
      scentFamily: null,
      notes: [],
      spaces: [],
      longevity: null,
    });
  });

  it("accepts spaces as ids or labels, in any case, and drops duplicates", () => {
    const product = parseProduct(
      withMeta({ spaces: '["Closets", "cars", "EVERY ROOM", "closets"]' }),
    );
    expect(product.fragrance.spaces).toEqual(["closets", "cars", "home"]);
  });

  it("accepts comma-separated text as well as Shopify list values", () => {
    const product = parseProduct(
      withMeta({ scent_notes: '["Rose", "Oud"]', spaces: "Drawers, Dressers" }),
    );
    expect(product.fragrance.notes).toEqual(["Rose", "Oud"]);
    expect(product.fragrance.spaces).toEqual(["drawers", "dressers"]);
  });

  it("keeps longevity text exactly as entered", () => {
    const product = parseProduct(withMeta({ longevity: "  Up to 8 weeks " }));
    expect(product.fragrance.longevity).toBe("Up to 8 weeks");
  });

  it("rejects an unknown scent family", () => {
    expect(() => parseProduct(withMeta({ scent_family: "Smoky" }))).toThrow();
  });

  it("rejects an unknown space", () => {
    expect(() => parseProduct(withMeta({ spaces: "Garage" }))).toThrow();
  });

  it("rejects a product with no variants", () => {
    const input = raw();
    input.variants.nodes = [];
    expect(() => parseProduct(input)).toThrow(/at least one variant/);
  });

  it("rejects an invalid handle", () => {
    const input = raw();
    input.handle = "Cedar Linen";
    expect(() => parseProduct(input)).toThrow(/Handle/);
  });

  it("rejects a malformed price", () => {
    const input = raw();
    input.priceRange.minVariantPrice.amount = "$18";
    expect(() => parseProduct(input)).toThrow();
  });
});

describe("badges", () => {
  it("reads the badge from tags in any case, by priority", () => {
    expect(badgeFromTags(["Woody"])).toBeNull();
    expect(badgeFromTags([" bestseller "])).toBe("Bestseller");
    expect(badgeFromTags(["Bestseller", "LIMITED EDITION"])).toBe("Limited edition");
    // "New scent" must not be read as plain "New", nor the reverse.
    expect(badgeFromTags(["new scent"])).toBe("New scent");
    expect(badgeFromTags(["new"])).toBe("New");
  });

  it("sets the badge on parsed products", () => {
    expect(parseProduct(raw()).badge).toBe("Bestseller");
  });
});

describe("parseRating", () => {
  const rating = (value: string, max = "5.0") =>
    JSON.stringify({ value, scale_min: "1.0", scale_max: max });

  it("reads Shopify's standard review metafields", () => {
    expect(parseRating(rating("4.7"), "128")).toEqual({ value: 4.7, scaleMax: 5, count: 128 });
  });

  it("treats missing, empty or malformed review data as no rating", () => {
    expect(parseRating(undefined, "3")).toBeNull();
    expect(parseRating(rating("4.5"), undefined)).toBeNull();
    expect(parseRating(rating("4.5"), "0")).toBeNull();
    expect(parseRating("not json", "3")).toBeNull();
    expect(parseRating(rating("6"), "3")).toBeNull();
    expect(parseRating(rating("4"), "2.5")).toBeNull();
  });

  it("never invents ratings for mock products", () => {
    expect(MOCK_PRODUCTS.map(parseProduct).every((p) => p.rating === null)).toBe(true);
  });

  it("reads ratings on a parsed product", () => {
    const input = raw();
    input.reviewMetafields = [
      { key: "rating", value: rating("4.6") },
      { key: "rating_count", value: "12" },
    ];
    expect(parseProduct(input).rating).toEqual({ value: 4.6, scaleMax: 5, count: 12 });
  });
});

describe("parseList", () => {
  it("handles empty, comma and JSON list values", () => {
    expect(parseList(undefined)).toEqual([]);
    expect(parseList(" a, ,b ")).toEqual(["a", "b"]);
    expect(parseList('["a"," b "]')).toEqual(["a", "b"]);
  });
});

describe("productJsonLd", () => {
  it("builds one Offer per variant with stock status", () => {
    const product = parseProduct(MOCK_PRODUCTS[2]);
    const ld = productJsonLd(product, "https://example.com");
    expect(ld["@type"]).toBe("Product");
    expect(ld.url).toBe("https://example.com/products/vanilla-amber");
    expect(ld.offers.map((o) => o.availability)).toEqual([
      "https://schema.org/InStock",
      "https://schema.org/OutOfStock",
    ]);
  });

  it("escapes < so JSON-LD cannot close its script tag", () => {
    expect(serializeJsonLd({ name: "</script><b>" })).not.toContain("<");
  });
});

describe("form schemas", () => {
  const contact = {
    name: "Ada",
    email: "ada@example.com",
    message: "Where is my order?",
  };

  it("accepts a valid contact form", () => {
    expect(ContactFormSchema.safeParse(contact).success).toBe(true);
  });

  it("rejects a bad email and a short message", () => {
    const result = ContactFormSchema.safeParse({
      ...contact,
      email: "not-an-email",
      message: "hi",
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path[0])).toEqual([
      "email",
      "message",
    ]);
  });

  it("rejects submissions that fill the honeypot", () => {
    expect(
      NewsletterFormSchema.safeParse({
        email: "ada@example.com",
        website: "spam.example",
      }).success,
    ).toBe(false);
  });
});
