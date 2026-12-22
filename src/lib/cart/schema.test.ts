import { describe, expect, it } from "vitest";

import { AddToBagSchema, CartPayloadSchema, MAX_QUANTITY } from "./schema";

const variantId = "gid://shopify/ProductVariant/10";

describe("AddToBagSchema", () => {
  it("accepts a Shopify variant and a quantity from a form", () => {
    expect(AddToBagSchema.parse({ variantId, quantity: "2" })).toEqual({ variantId, quantity: 2 });
  });

  it("rejects other ids and quantities out of range", () => {
    expect(AddToBagSchema.safeParse({ variantId: "gid://shopify/Product/10", quantity: 1 }).success).toBe(false);
    expect(AddToBagSchema.safeParse({ variantId: "10", quantity: 1 }).success).toBe(false);
    expect(AddToBagSchema.safeParse({ variantId, quantity: 0 }).success).toBe(false);
    expect(AddToBagSchema.safeParse({ variantId, quantity: MAX_QUANTITY + 1 }).success).toBe(false);
    expect(AddToBagSchema.safeParse({ variantId, quantity: 1.5 }).success).toBe(false);
  });
});

describe("CartPayloadSchema", () => {
  it("reads a cart and Shopify's user errors", () => {
    const payload = CartPayloadSchema.parse({
      cart: { id: "gid://shopify/Cart/abc", checkoutUrl: "https://fursd.myshopify.com/cart/c/abc", totalQuantity: 3 },
      userErrors: [],
    });
    expect(payload.cart?.totalQuantity).toBe(3);
    expect(CartPayloadSchema.parse({ cart: null, userErrors: [{ message: "Out of stock", code: null }] }).cart).toBeNull();
  });
});
