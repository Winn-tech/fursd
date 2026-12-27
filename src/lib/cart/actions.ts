"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";

import { getProducts, storefrontFetch } from "../shopify/client";
import { getShopifyConfig } from "../shopify/config";
import { CART_COOKIE, SAMPLE_BAG_COOKIE, setBagCookie } from "./cookies";
import {
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_LINES_UPDATE_MUTATION,
} from "./queries";
import { readSampleLines, setSampleQuantity } from "./sample-bag";
import {
  AddToBagSchema,
  CartPayloadSchema,
  UpdateLineSchema,
  type AddToBagState,
  type UpdateLineState,
} from "./schema";

const TRY_AGAIN = "Something went wrong. Please try again in a moment.";

/** Runs a cart mutation; `field` is the name of its payload. */
async function mutateCart(query: string, field: string, variables: Record<string, unknown>) {
  const data = await storefrontFetch<Record<string, unknown>>(query, variables);
  return CartPayloadSchema.parse(data[field]);
}

/**
 * Adds a pack to the customer's Shopify cart, creating the cart on first use.
 * Checkout itself happens on Shopify, through the cart's checkoutUrl. Until a
 * store is connected, it goes in the sample bag instead.
 */
export async function addToBag(_previous: AddToBagState, formData: FormData): Promise<AddToBagState> {
  const parsed = AddToBagSchema.safeParse({
    variantId: formData.get("variantId"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Please choose a pack." };
  }
  const { variantId, quantity } = parsed.data;

  try {
    if (!getShopifyConfig()) return await addToSampleBag(variantId, quantity);

    const lines = [{ merchandiseId: variantId, quantity }];
    const create = () => mutateCart(CART_CREATE_MUTATION, "cartCreate", { lines });
    const cartId = (await cookies()).get(CART_COOKIE)?.value;

    let payload = cartId
      ? await mutateCart(CART_LINES_ADD_MUTATION, "cartLinesAdd", { cartId, lines })
      : await create();
    // An expired or unknown cart comes back empty: start a fresh one.
    if (cartId && !payload.cart) payload = await create();

    const { cart, userErrors } = payload;
    if (!cart || userErrors.length > 0) {
      // Shopify's messages are written for shoppers (e.g. not enough stock).
      return { status: "error", message: userErrors[0]?.message ?? "That pack couldn't be added." };
    }

    await setBagCookie(CART_COOKIE, cart.id);
    refresh();
    return { status: "added", totalQuantity: cart.totalQuantity };
  } catch (error) {
    console.error("Add to bag failed:", error);
    return { status: "error", message: TRY_AGAIN };
  }
}

async function addToSampleBag(variantId: string, quantity: number): Promise<AddToBagState> {
  const products = await getProducts();
  const variant = products.flatMap((p) => p.variants).find((v) => v.id === variantId);
  if (!variant?.availableForSale) return { status: "error", message: "That pack is sold out." };

  const current = readSampleLines((await cookies()).get(SAMPLE_BAG_COOKIE)?.value);
  const held = current.find((line) => line.id === variantId)?.quantity ?? 0;
  const lines = setSampleQuantity(current, variantId, held + quantity);
  await setBagCookie(SAMPLE_BAG_COOKIE, JSON.stringify(lines));
  refresh();
  return { status: "added", totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0) };
}

/** Changes how many of a line are in the bag; 0 removes it. */
export async function updateBagLine(_previous: UpdateLineState, formData: FormData): Promise<UpdateLineState> {
  const parsed = UpdateLineSchema.safeParse({
    lineId: formData.get("lineId"),
    quantity: formData.get("quantity"),
  });
  if (!parsed.success) return { message: TRY_AGAIN };
  const { lineId, quantity } = parsed.data;

  try {
    const store = await cookies();
    if (!getShopifyConfig()) {
      const current = readSampleLines(store.get(SAMPLE_BAG_COOKIE)?.value);
      const held = current.some((line) => line.id === lineId);
      if (held) {
        await setBagCookie(SAMPLE_BAG_COOKIE, JSON.stringify(setSampleQuantity(current, lineId, quantity)));
      }
    } else {
      const cartId = store.get(CART_COOKIE)?.value;
      if (cartId) {
        const { userErrors } =
          quantity === 0
            ? await mutateCart(CART_LINES_REMOVE_MUTATION, "cartLinesRemove", { cartId, lineIds: [lineId] })
            : await mutateCart(CART_LINES_UPDATE_MUTATION, "cartLinesUpdate", {
                cartId,
                lines: [{ id: lineId, quantity }],
              });
        if (userErrors.length > 0) return { message: userErrors[0].message };
      }
    }
    refresh();
    return {};
  } catch (error) {
    console.error("Bag update failed:", error);
    return { message: TRY_AGAIN };
  }
}
