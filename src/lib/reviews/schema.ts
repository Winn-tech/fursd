import { z } from "zod";

import type { Product, Rating } from "../shopify/schema";

/**
 * Customer reviews shown on the homepage. Each one is an entry of this
 * metaobject type, created by the admin from a real customer's words:
 *
 *   quote     multi-line text, required
 *   author    single line text, required (e.g. "Amara O.")
 *   location  single line text, optional (e.g. "Austin, TX")
 *   rating    integer 1–5, optional
 *   product   product reference, optional (the bag being reviewed)
 */
export const TESTIMONIAL_TYPE = "fursd_testimonial";

export const QUOTE_MAX = 400;
export const AUTHOR_MAX = 60;
export const LOCATION_MAX = 60;

export const TestimonialSchema = z.object({
  id: z.string().min(1),
  quote: z.string().trim().min(1).max(QUOTE_MAX),
  author: z.string().trim().min(1).max(AUTHOR_MAX),
  location: z.string().trim().max(LOCATION_MAX).nullable(),
  rating: z.number().int().min(1).max(5).nullable(),
  product: z.object({ handle: z.string().min(1), title: z.string().min(1) }).nullable(),
});
export type Testimonial = z.infer<typeof TestimonialSchema>;

const RawFieldSchema = z.object({
  key: z.string(),
  value: z.string().nullable(),
  reference: z.unknown().optional(),
});

export const RawTestimonialSchema = z.object({
  handle: z.string(),
  fields: z.array(RawFieldSchema),
});
export type RawTestimonial = z.infer<typeof RawTestimonialSchema>;

const ProductReferenceSchema = z.object({ handle: z.string().min(1), title: z.string().min(1) });

/** Reads one metaobject entry. Anything incomplete is left out (null), not shown half-filled. */
export function parseTestimonial(input: unknown): Testimonial | null {
  const raw = RawTestimonialSchema.safeParse(input);
  if (!raw.success) return null;

  const field = (key: string) => raw.data.fields.find((f) => f.key === key);
  const text = (key: string) => field(key)?.value?.trim() || null;

  const ratingText = text("rating");
  const rating = ratingText && /^\d+$/.test(ratingText) ? Number(ratingText) : null;
  const product = ProductReferenceSchema.safeParse(field("product")?.reference);

  const result = TestimonialSchema.safeParse({
    id: raw.data.handle,
    quote: text("quote"),
    author: text("author"),
    location: text("location"),
    rating,
    product: product.success ? product.data : null,
  });
  return result.success ? result.data : null;
}

/**
 * One overall rating across the catalogue, from each product's review
 * metafields, weighted by how many reviews each has. Null without reviews.
 */
export function overallRating(products: Pick<Product, "rating">[]): Rating | null {
  let total = 0;
  let count = 0;
  for (const { rating } of products) {
    if (!rating) continue;
    total += (rating.value / rating.scaleMax) * 5 * rating.count;
    count += rating.count;
  }
  if (count === 0) return null;
  return { value: Math.round((total / count) * 10) / 10, scaleMax: 5, count };
}
