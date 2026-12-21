import { formatMoney } from "../format";
import type { Badge, Image, Product, ScentFamily } from "../shopify/schema";

/** The few product details a chat card shows. Built on the server from Shopify data. */
export type ChatProductCard = {
  handle: string;
  title: string;
  /** "From $18.00" when pack prices differ, otherwise "$18.00". */
  price: string;
  scentFamily: ScentFamily | null;
  notes: string[];
  badge: Badge | null;
  soldOut: boolean;
  image: Pick<Image, "url" | "altText"> | null;
};

/** Most cards one reply shows. */
export const MAX_CHAT_CARDS = 3;

export function toChatCard(product: Product): ChatProductCard {
  const prices = new Set(product.variants.map((v) => v.price.amount));
  const image = product.featuredImage ?? product.images[0] ?? null;
  return {
    handle: product.handle,
    title: product.title,
    price: `${prices.size > 1 ? "From " : ""}${formatMoney(product.fromPrice)}`,
    scentFamily: product.fragrance.scentFamily,
    notes: product.fragrance.notes.slice(0, 2),
    badge: product.badge,
    soldOut: !product.availableForSale,
    image: image && { url: image.url, altText: image.altText },
  };
}

/** Cards for the given handles, in that order. Unknown handles are skipped. */
export function cardsFor(products: Product[], handles: string[]): ChatProductCard[] {
  const byHandle = new Map(products.map((p) => [p.handle, p]));
  return handles
    .map((handle) => byHandle.get(handle))
    .filter((p): p is Product => p !== undefined)
    .map(toChatCard);
}
