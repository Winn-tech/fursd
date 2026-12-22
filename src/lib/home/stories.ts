import { formatMoney } from "../format";
import type { Money, Product } from "../shopify/schema";

/**
 * New arrivals: one tall card per product, newest first, built only from
 * what Shopify returns, with the bag beneath each card to add to the bag.
 */

export type StoryPack = { id: string; title: string; price: string; available: boolean };

/** Everything a card needs, serialisable for the client. */
export type Story = {
  id: string;
  handle: string;
  title: string;
  price: string;
  scentFamily: string | null;
  notes: string[];
  badge: string | null;
  soldOut: boolean;
  image: { url: string; alt: string } | null;
  packs: StoryPack[];
};

function priceLabel(variants: { price: Money }[], from: Money) {
  const prices = new Set(variants.map((v) => v.price.amount));
  return `${prices.size > 1 ? "From " : ""}${formatMoney(from)}`;
}

export function toStory(product: Product): Story {
  const image = product.featuredImage ?? product.images[0] ?? null;
  return {
    id: product.id,
    handle: product.handle,
    title: product.title,
    price: priceLabel(product.variants, product.fromPrice),
    scentFamily: product.fragrance.scentFamily,
    notes: product.fragrance.notes,
    badge: product.badge,
    soldOut: !product.availableForSale,
    image: image ? { url: image.url, alt: image.altText ?? product.title } : null,
    packs: product.variants.map((v) => ({
      id: v.id,
      title: v.title,
      price: formatMoney(v.price),
      available: v.availableForSale,
    })),
  };
}

/** Keeps Shopify's order (newest first), moving sold-out bags to the end. */
export function orderStories(stories: Story[]) {
  return [...stories].sort((a, b) => Number(a.soldOut) - Number(b.soldOut));
}
