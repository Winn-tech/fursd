import "server-only";

import { cookies } from "next/headers";

/** The Shopify cart id. Only the server reads it. */
export const CART_COOKIE = "fursd_cart";
/** The sample bag's contents, before a store is connected. */
export const SAMPLE_BAG_COOKIE = "fursd_sample_bag";

export async function setBagCookie(name: string, value: string) {
  (await cookies()).set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}
