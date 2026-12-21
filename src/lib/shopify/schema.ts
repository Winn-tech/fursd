import { z } from "zod";

/**
 * FURSD product schema (luxury home fragrance bags).
 *
 * Two layers:
 *  1. Raw*Schema  - the exact shape returned by Shopify's Storefront API for
 *                   the queries in ./queries.ts. Validated at the API boundary.
 *  2. ProductSchema - FURSD's own product model that pages and components use.
 *
 * parseProduct() runs raw -> validated -> normalised -> validated, so a bad
 * record from Shopify fails loudly here instead of breaking a page later.
 */

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------

export const MoneySchema = z.object({
  // Shopify sends decimal amounts as strings, e.g. "18.0"
  amount: z.string().regex(/^\d+(\.\d+)?$/, "Expected a decimal amount"),
  currencyCode: z.string().length(3),
});
export type Money = z.infer<typeof MoneySchema>;

export const ImageSchema = z.object({
  url: z.url(),
  altText: z.string().nullable(),
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
});
export type Image = z.infer<typeof ImageSchema>;

const SelectedOptionSchema = z.object({ name: z.string(), value: z.string() });
const ProductOptionSchema = z.object({
  name: z.string(),
  values: z.array(z.string()),
});

// ---------------------------------------------------------------------------
// Fragrance bag details (product metafields)
// ---------------------------------------------------------------------------

/** Scent families. Add to this list (and Shopify's preset choices) to extend. */
export const SCENT_FAMILIES = [
  "Floral",
  "Fresh",
  "Woody",
  "Citrus",
  "Amber",
  "Herbal",
] as const;
export const ScentFamilySchema = z.enum(SCENT_FAMILIES);
export type ScentFamily = z.infer<typeof ScentFamilySchema>;

/** Where a bag is made to go. Ids are used in URLs, labels on the page. */
export const SPACES = ["closets", "drawers", "dressers", "cars", "home"] as const;
export const SpaceSchema = z.enum(SPACES);
export type Space = z.infer<typeof SpaceSchema>;
export const SPACE_LABELS: Record<Space, string> = {
  closets: "Closets",
  drawers: "Drawers",
  dressers: "Dressers",
  cars: "Cars",
  home: "Every room",
};

/**
 * Fragrance details live in Shopify product metafields under the "fursd"
 * namespace. See docs/shopify-setup.md for the definitions to create.
 */
export const FRAGRANCE_METAFIELD_NAMESPACE = "fursd";
export const FRAGRANCE_METAFIELD_KEYS = [
  "scent_family",
  "scent_notes",
  "spaces",
  "longevity",
] as const;

export const FragranceSchema = z.object({
  scentFamily: ScentFamilySchema.nullable(),
  notes: z.array(z.string()),
  spaces: z.array(SpaceSchema),
  /** Free text, e.g. "Up to 8 weeks". Shown exactly as entered. */
  longevity: z.string().max(60).nullable(),
});
export type Fragrance = z.infer<typeof FragranceSchema>;

// ---------------------------------------------------------------------------
// Merchandising: badges and ratings
// ---------------------------------------------------------------------------

/**
 * Card badges, set by tagging the product in Shopify with the exact label
 * (any case). When a product has several, the first in this list wins.
 */
export const BADGES = [
  "Limited edition",
  "New scent",
  "New",
  "Award winner",
  "Bestseller",
] as const;
export const BadgeSchema = z.enum(BADGES);
export type Badge = z.infer<typeof BadgeSchema>;

export function badgeFromTags(tags: string[]): Badge | null {
  const normalised = new Set(tags.map((tag) => tag.trim().toLowerCase()));
  return BADGES.find((badge) => normalised.has(badge.toLowerCase())) ?? null;
}

/**
 * Star ratings come from Shopify's standard review metafields
 * (reviews.rating and reviews.rating_count), which review apps such as
 * Judge.me, Okendo and Yotpo fill in.
 */
export const REVIEW_METAFIELD_NAMESPACE = "reviews";
export const REVIEW_METAFIELD_KEYS = ["rating", "rating_count"] as const;

export const RatingSchema = z.object({
  value: z.number().min(0),
  scaleMax: z.number().positive(),
  count: z.number().int().min(1),
});
export type Rating = z.infer<typeof RatingSchema>;

const RatingMetafieldSchema = z.object({
  value: z.coerce.number(),
  scale_max: z.coerce.number(),
});

/**
 * Reads the review metafields. Review data comes from a third-party app, so
 * anything missing or malformed means "no rating" rather than an error.
 */
export function parseRating(
  rating: string | undefined,
  count: string | undefined,
): Rating | null {
  if (!rating || !count) return null;
  try {
    const parsed = RatingMetafieldSchema.parse(JSON.parse(rating));
    const result = RatingSchema.safeParse({
      value: parsed.value,
      scaleMax: parsed.scale_max,
      count: Number(count),
    });
    if (!result.success || result.data.value > result.data.scaleMax) return null;
    return result.data;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Raw Storefront API shapes
// ---------------------------------------------------------------------------

// Aliased `metafields(identifiers: ...)` entries. Shopify returns null for any
// identifier that has no value on this product.
const RawMetafieldSchema = z
  .object({ key: z.string(), value: z.string().nullable() })
  .nullable();

const RawVariantSchema = z.object({
  id: z.string(),
  title: z.string(),
  availableForSale: z.boolean(),
  price: MoneySchema,
  selectedOptions: z.array(SelectedOptionSchema),
  image: ImageSchema.nullable(),
});

export const RawProductSchema = z.object({
  id: z.string(),
  handle: z.string(),
  title: z.string(),
  description: z.string(),
  descriptionHtml: z.string(),
  vendor: z.string(),
  productType: z.string(),
  tags: z.array(z.string()),
  availableForSale: z.boolean(),
  priceRange: z.object({ minVariantPrice: MoneySchema }),
  featuredImage: ImageSchema.nullable(),
  images: z.object({ nodes: z.array(ImageSchema) }),
  options: z.array(ProductOptionSchema),
  variants: z.object({ nodes: z.array(RawVariantSchema) }),
  fragranceMetafields: z.array(RawMetafieldSchema),
  reviewMetafields: z.array(RawMetafieldSchema),
});
export type RawProduct = z.infer<typeof RawProductSchema>;

// ---------------------------------------------------------------------------
// FURSD domain model
// ---------------------------------------------------------------------------

export const VariantSchema = RawVariantSchema;
export type Variant = z.infer<typeof VariantSchema>;

export const ProductSchema = z.object({
  id: z.string().min(1),
  handle: z
    .string()
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "Handle must be lowercase words separated by hyphens",
    ),
  title: z.string().min(1),
  description: z.string(),
  descriptionHtml: z.string(),
  vendor: z.string(),
  productType: z.string(),
  tags: z.array(z.string()),
  availableForSale: z.boolean(),
  /** Lowest variant price, for "From $X" display. */
  fromPrice: MoneySchema,
  featuredImage: ImageSchema.nullable(),
  images: z.array(ImageSchema),
  options: z.array(ProductOptionSchema),
  variants: z.array(VariantSchema).min(1, "A product needs at least one variant"),
  fragrance: FragranceSchema,
  /** Card badge from the product's tags, e.g. "Bestseller". */
  badge: BadgeSchema.nullable(),
  /** Null until a review app has rated the product. */
  rating: RatingSchema.nullable(),
});
export type Product = z.infer<typeof ProductSchema>;

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

/**
 * A list metafield arrives either as Shopify's list type (a JSON array
 * string, e.g. '["Closets","Cars"]') or as comma-separated text.
 */
export function parseList(value: string | undefined): string[] {
  if (!value) return [];
  const trimmed = value.trim();
  if (trimmed.startsWith("[")) {
    return z.array(z.string()).parse(JSON.parse(trimmed)).map((s) => s.trim()).filter(Boolean);
  }
  return trimmed
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Accepts a space id ("cars") or its label ("Cars", "Every room"), any case. */
function toSpace(value: string): Space {
  const key = value.trim().toLowerCase();
  const match = SPACES.find(
    (space) => space === key || SPACE_LABELS[space].toLowerCase() === key,
  );
  return SpaceSchema.parse(match ?? value);
}

function metafieldMap(fields: RawProduct["fragranceMetafields"]) {
  const map = new Map<string, string>();
  for (const field of fields) {
    if (field?.value) map.set(field.key, field.value);
  }
  return map;
}

function toProduct(raw: RawProduct): Product {
  const meta = metafieldMap(raw.fragranceMetafields);
  const reviews = metafieldMap(raw.reviewMetafields);
  const scentFamily = meta.get("scent_family");

  return {
    id: raw.id,
    handle: raw.handle,
    title: raw.title,
    description: raw.description,
    descriptionHtml: raw.descriptionHtml,
    vendor: raw.vendor,
    productType: raw.productType,
    tags: raw.tags,
    availableForSale: raw.availableForSale,
    fromPrice: raw.priceRange.minVariantPrice,
    featuredImage: raw.featuredImage,
    images: raw.images.nodes,
    options: raw.options,
    variants: raw.variants.nodes,
    fragrance: {
      scentFamily: scentFamily ? ScentFamilySchema.parse(scentFamily) : null,
      notes: parseList(meta.get("scent_notes")),
      spaces: [...new Set(parseList(meta.get("spaces")).map(toSpace))],
      longevity: meta.get("longevity")?.trim() || null,
    },
    badge: badgeFromTags(raw.tags),
    rating: parseRating(reviews.get("rating"), reviews.get("rating_count")),
  };
}

/** Validate a Storefront API product node and convert it to a FURSD Product. */
export function parseProduct(input: unknown): Product {
  return ProductSchema.parse(toProduct(RawProductSchema.parse(input)));
}
