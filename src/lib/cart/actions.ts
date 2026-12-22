"use server";

import { cookies } from "next/headers";

import { storefrontFetch } from "../shopify/client";
import { getShopifyConfig } from "../shopify/config";
import { CART_CREATE_MUTATION, CART_LINES_ADD_MUTATION } from "./queries";
import { AddToBagSchema, CartPayloadSchema, type AddToBagState, type Cart } from "./schema";

/** The Shopify cart id lives in this cookie; only the server reads it. */
const CART_COOKIE = "fursd_cart";
const CART_COOKIE_MAX_AGE = 60 * 60 * 24 * 14;

type Line = { merchandiseId: string; quantity: number };

async function createCart(lines: Line[]) {
  const data = await storefrontFetch<{ cartCreate: unknown }>(CART_CREATE_MUTATION, { lines });
  return CartPayloadSchema.parse(data.cartCreate);
}

async function addLines(cartId: string, lines: Line[]) {
  const data = await storefrontFetch<{ cartLinesAdd: unknown }>(CART_LINES_ADD_MUTATION, { cartId, lines });
  return CartPayloadSchema.parse(data.cartLinesAdd);
}

/**
 * Adds a pack to the customer's Shopify cart, creating the cart on first use.
 * Checkout itself happens on Shopify, through the cart's checkoutUrl.
 */
export async function addToBag(_previous: AddToBagState, formData: FormData): Promise<AddToBagState> {
  const parsed = AddToBagSchema.safeParse({
    variantId: formData.get("variantId"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Please choose a pack." };
  }

  // Until a store is connected there is no cart to add to. Say so plainly.
  if (!getShopifyConfig()) {
    return { status: "error", message: "The bag isn't connected yet. Checkout opens once the store is live." };
  }

  const lines = [{ merchandiseId: parsed.data.variantId, quantity: parsed.data.quantity }];
  const cookieStore = await cookies();
  const existingId = cookieStore.get(CART_COOKIE)?.value;

  try {
    let payload = existingId ? await addLines(existingId, lines) : await createCart(lines);
    // An expired or unknown cart comes back empty: start a fresh one.
    if (existingId && !payload.cart) payload = await createCart(lines);

    const cart: Cart | null = payload.cart;
    if (!cart || payload.userErrors.length > 0) {
      // Shopify's messages are written for shoppers (e.g. not enough stock).
      return { status: "error", message: payload.userErrors[0]?.message ?? "That pack couldn't be added." };
    }

    cookieStore.set(CART_COOKIE, cart.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: CART_COOKIE_MAX_AGE,
    });
    return { status: "added", checkoutUrl: cart.checkoutUrl, totalQuantity: cart.totalQuantity };
  } catch (error) {
    console.error("Add to bag failed:", error);
    return { status: "error", message: "Something went wrong. Please try again in a moment." };
  }
}
