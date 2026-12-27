import { z } from "zod";

import type { Money, Product } from "../shopify/schema";
import { EMPTY_BAG, MAX_LINE_QUANTITY, type Bag, type BagLine } from "./schema";

/**
 * A stand-in bag, used only until a Shopify store is connected, so the bag can
 * be tried with the sample products. It is a small cookie of pack ids and
 * quantities; names and prices always come from the catalogue.
 */
const SampleLinesSchema = z
  .array(z.object({ id: z.string(), quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY) }))
  .max(50);
export type SampleLine = z.infer<typeof SampleLinesSchema>[number];

/** Reads the cookie. Anything unreadable counts as an empty bag. */
export function readSampleLines(cookie: string | undefined): SampleLine[] {
  try {
    return SampleLinesSchema.parse(JSON.parse(cookie ?? "[]"));
  } catch {
    return [];
  }
}

/** Sets a pack's quantity, adding or removing its line as needed. */
export function setSampleQuantity(lines: SampleLine[], id: string, quantity: number): SampleLine[] {
  const next = Math.min(MAX_LINE_QUANTITY, quantity);
  if (next <= 0) return lines.filter((line) => line.id !== id);
  if (!lines.some((line) => line.id === id)) return [...lines, { id, quantity: next }];
  return lines.map((line) => (line.id === id ? { id, quantity: next } : line));
}

/** Works in whole cents, so prices never pick up rounding errors. */
function times(price: Money, quantity: number): Money {
  return { ...price, amount: ((Math.round(Number(price.amount) * 100) * quantity) / 100).toFixed(2) };
}

export function buildSampleBag(lines: SampleLine[], products: Product[]): Bag {
  const bagLines = lines.flatMap(({ id, quantity }): BagLine[] => {
    const product = products.find((p) => p.variants.some((v) => v.id === id));
    const variant = product?.variants.find((v) => v.id === id);
    if (!product || !variant) return [];
    return [{
      id,
      quantity,
      handle: product.handle,
      title: product.title,
      pack: variant.title,
      image: variant.image ?? product.featuredImage,
      scentFamily: product.fragrance.scentFamily,
      unitPrice: variant.price,
      total: times(variant.price, quantity),
    }];
  });
  if (bagLines.length === 0) return EMPTY_BAG;

  const cents = bagLines.reduce((sum, line) => sum + Math.round(Number(line.total.amount) * 100), 0);
  return {
    lines: bagLines,
    totalQuantity: bagLines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: { amount: (cents / 100).toFixed(2), currencyCode: bagLines[0].total.currencyCode },
    checkoutUrl: null,
  };
}
