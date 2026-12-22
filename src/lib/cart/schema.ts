import { z } from "zod";

/** Most of one pack a customer can add at a time. */
export const MAX_QUANTITY = 10;

export const AddToBagSchema = z.object({
  variantId: z.string().regex(/^gid:\/\/shopify\/ProductVariant\/\d+$/, "Please choose a pack."),
  quantity: z.coerce.number().int().min(1).max(MAX_QUANTITY),
});

export type AddToBagState = {
  status: "idle" | "added" | "error";
  message?: string;
  /** Shopify's hosted checkout for this cart. */
  checkoutUrl?: string;
  /** Items in the bag after this add. */
  totalQuantity?: number;
};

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
