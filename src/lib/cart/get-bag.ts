import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { getProducts, storefrontFetch } from "../shopify/client";
import { getShopifyConfig } from "../shopify/config";
import { CART_COOKIE, SAMPLE_BAG_COOKIE } from "./cookies";
import { CART_QUERY } from "./queries";
import { buildSampleBag, readSampleLines } from "./sample-bag";
import { EMPTY_BAG, parseBag, type Bag } from "./schema";

/**
 * The customer's bag, or null when Shopify can't be reached (which is not the
 * same as an empty bag). Read once per request, however many components ask.
 * Reads cookies, so render it inside <Suspense>.
 */
export const getBag = cache(async (): Promise<Bag | null> => {
  const store = await cookies();

  if (!getShopifyConfig()) {
    const lines = readSampleLines(store.get(SAMPLE_BAG_COOKIE)?.value);
    return lines.length > 0 ? buildSampleBag(lines, await getProducts()) : EMPTY_BAG;
  }

  const id = store.get(CART_COOKIE)?.value;
  if (!id) return EMPTY_BAG;
  try {
    const data = await storefrontFetch<{ cart: unknown }>(CART_QUERY, { id });
    // Shopify forgets a cart once it is paid for or expires.
    return data.cart ? parseBag(data.cart) : EMPTY_BAG;
  } catch (error) {
    console.error("Bag unavailable:", error);
    return null;
  }
});
