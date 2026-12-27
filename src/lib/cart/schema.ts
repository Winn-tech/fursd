import { z } from "zod";

import { ImageSchema, MoneySchema, ScentFamilySchema, type Image, type Money, type ScentFamily } from "../shopify/schema";

/** Most of one pack a customer can add at a time. */
export const MAX_QUANTITY = 10;
/** Most of one pack a bag can hold. */
export const MAX_LINE_QUANTITY = 99;

const VariantIdSchema = z.string().regex(/^gid:\/\/shopify\/ProductVariant\/\d+$/, "Please choose a pack.");

export const AddToBagSchema = z.object({
  variantId: VariantIdSchema,
  quantity: z.coerce.number().int().min(1).max(MAX_QUANTITY),
});

/** A new quantity for a line already in the bag. 0 removes it. */
export const UpdateLineSchema = z.object({
  lineId: z.string().min(1).max(500),
  // Checked as text first, so a missing quantity is an error and not a 0.
  quantity: z.string().regex(/^\d{1,2}$/).transform(Number),
});

export type AddToBagState = {
  status: "idle" | "added" | "error";
  message?: string;
  /** Items in the bag after this add. */
  totalQuantity?: number;
};

export type UpdateLineState = { message?: string };

/** The cart fields every cart mutation returns. */
export const CartSchema = z.object({
  id: z.string(),
  checkoutUrl: z.url(),
  totalQuantity: z.number().int(),
});
export type Cart = z.infer<typeof CartSchema>;

export const CartPayloadSchema = z.object({
  cart: CartSchema.nullable(),
  userErrors: z.array(z.object({ message: z.string(), code: z.string().nullable().optional() })),
});

// ---------------------------------------------------------------------------
// The whole bag, for the bag page and the navbar's count
// ---------------------------------------------------------------------------

export type BagLine = {
  id: string;
  quantity: number;
  handle: string;
  title: string;
  pack: string;
  image: Image | null;
  scentFamily: ScentFamily | null;
  unitPrice: Money;
  total: Money;
};

export type Bag = {
  lines: BagLine[];
  totalQuantity: number;
  /** Null when the bag is empty. */
  subtotal: Money | null;
  /** Shopify's hosted checkout. Null for the sample bag, which can't be bought. */
  checkoutUrl: string | null;
};

export const EMPTY_BAG: Bag = { lines: [], totalQuantity: 0, subtotal: null, checkoutUrl: null };

const RawBagSchema = CartSchema.extend({
  cost: z.object({ subtotalAmount: MoneySchema }),
  lines: z.object({
    nodes: z.array(
      z.object({
        id: z.string(),
        quantity: z.number().int(),
        cost: z.object({ amountPerQuantity: MoneySchema, totalAmount: MoneySchema }),
        merchandise: z.object({
          title: z.string(),
          image: ImageSchema.nullable(),
          product: z.object({
            handle: z.string(),
            title: z.string(),
            scentFamily: z.object({ value: z.string() }).nullable(),
          }),
        }),
      }),
    ),
  }),
});

/** Validate a Storefront API cart and convert it to a bag. */
export function parseBag(input: unknown): Bag {
  const raw = RawBagSchema.parse(input);
  if (raw.lines.nodes.length === 0) return EMPTY_BAG;
  return {
    totalQuantity: raw.totalQuantity,
    subtotal: raw.cost.subtotalAmount,
    checkoutUrl: raw.checkoutUrl,
    lines: raw.lines.nodes.map(({ id, quantity, cost, merchandise }) => ({
      id,
      quantity,
      handle: merchandise.product.handle,
      title: merchandise.product.title,
      pack: merchandise.title,
      image: merchandise.image,
      scentFamily: ScentFamilySchema.nullable().catch(null).parse(merchandise.product.scentFamily?.value ?? null),
      unitPrice: cost.amountPerQuantity,
      total: cost.totalAmount,
    })),
  };
}
