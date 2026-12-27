import "server-only";

import { SPACE_LABELS, SPACES } from "../shopify/schema";
import { listAdminProducts } from "./products-store";

/** Pages the admin's editors offer when adding a link: live bags first, then the shop. */
export async function getLinkSuggestions() {
  const products = await listAdminProducts();
  return [
    ...products
      .filter((p) => p.status === "active")
      .map((p) => ({ href: `/products/${p.handle}`, label: p.title }))
      .sort((a, b) => a.label.localeCompare(b.label)),
    { href: "/shop", label: "All fragrance bags" },
    ...SPACES.map((space) => ({ href: `/shop?space=${space}`, label: `Bags for ${SPACE_LABELS[space].toLowerCase()}` })),
    { href: "/discover#finder", label: "Scent finder" },
    { href: "/discover#care", label: "Making scent last" },
    { href: "/about", label: "About FURSD" },
    { href: "/journal", label: "Journal" },
    { href: "/shipping-returns", label: "Shipping & returns" },
    { href: "/contact", label: "Contact us" },
  ];
}
