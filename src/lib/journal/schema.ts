import { z } from "zod";

import { ImageSchema } from "../shopify/schema";

/**
 * FURSD Journal schema.
 *
 * Stories are Shopify blog articles in the blog whose handle is
 * JOURNAL_BLOG_HANDLE. Categories are created by the admin as Shopify
 * metaobjects (type JOURNAL_CATEGORY_TYPE), and each article points to one
 * through its `fursd.category` metafield. See docs/shopify-setup.md.
 *
 * Three layers, as for products:
 *  1. Raw*Schema        - the exact Storefront API shapes, validated on arrival.
 *  2. Article / JournalCategory - FURSD's own models used by pages.
 *  3. JournalCategoryInputSchema - what the admin dashboard accepts when an
 *     admin creates or edits a category.
 */

export const JOURNAL_BLOG_HANDLE = "journal";

// ---------------------------------------------------------------------------
// Categories (admin-created metaobjects)
// ---------------------------------------------------------------------------

/** Metaobject definition type the admin creates categories with. */
export const JOURNAL_CATEGORY_TYPE = "fursd_journal_category";
/** Article metafield that references the story's category. */
export const ARTICLE_CATEGORY_METAFIELD = { namespace: "fursd", key: "category" } as const;

const HANDLE_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HANDLE_MESSAGE = "Use lowercase words separated by hyphens, e.g. home-fragrance-guides";

export const CATEGORY_TITLE_MAX = 60;
export const CATEGORY_DESCRIPTION_MAX = 280;

export const JournalCategorySchema = z.object({
  /** Stable id from the admin; also the chapter's link, /journal#<handle>. */
  handle: z.string().regex(HANDLE_PATTERN, HANDLE_MESSAGE),
  title: z.string().trim().min(1).max(CATEGORY_TITLE_MAX),
  description: z.string().trim().max(CATEGORY_DESCRIPTION_MAX).nullable(),
  /** Lower numbers come first on the Journal page. */
  sortOrder: z.number().int(),
});
export type JournalCategory = z.infer<typeof JournalCategorySchema>;

const RawFieldSchema = z.object({ key: z.string(), value: z.string().nullable() });

export const RawCategoryMetaobjectSchema = z.object({
  handle: z.string(),
  fields: z.array(RawFieldSchema),
});

/**
 * Converts a category metaobject. A category the admin left incomplete
 * (e.g. no title) returns null, so its stories still show, uncategorised,
 * instead of the page breaking.
 */
export function parseCategory(input: unknown): JournalCategory | null {
  const raw = RawCategoryMetaobjectSchema.safeParse(input);
  if (!raw.success) return null;
  const field = (key: string) => raw.data.fields.find((f) => f.key === key)?.value?.trim() || null;
  const sortOrder = Number(field("sort_order") ?? 0);

  const result = JournalCategorySchema.safeParse({
    handle: raw.data.handle,
    title: field("title") ?? "",
    description: field("description"),
    sortOrder: Number.isInteger(sortOrder) ? sortOrder : 0,
  });
  return result.success ? result.data : null;
}

/** "Home Fragrance & Care" → "home-fragrance-and-care". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * What the admin dashboard accepts to create or edit a category. The handle
 * is optional: left empty, it is made from the title.
 */
export const JournalCategoryInputSchema = z
  .object({
    title: z.string().trim().min(1, "Give the category a title").max(CATEGORY_TITLE_MAX),
    handle: z
      .string()
      .trim()
      .transform((value) => value || undefined)
      .pipe(z.string().regex(HANDLE_PATTERN, HANDLE_MESSAGE).optional())
      .optional(),
    description: z.string().trim().max(CATEGORY_DESCRIPTION_MAX).default(""),
    sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  })
  .transform((input) => ({ ...input, handle: input.handle ?? slugify(input.title) }))
  .refine((input) => HANDLE_PATTERN.test(input.handle), {
    message: "Add letters or numbers to the title, or set a handle",
    path: ["handle"],
  });
export type JournalCategoryInput = z.infer<typeof JournalCategoryInputSchema>;

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

/** Average adult silent reading speed, for the "x min read" label. */
const WORDS_PER_MINUTE = 220;
const EXCERPT_LENGTH = 180;

export const RawArticleSchema = z.object({
  handle: z.string(),
  title: z.string(),
  excerpt: z.string().nullable(),
  /** Plain-text body; used for the reading time and a fallback excerpt. */
  content: z.string(),
  publishedAt: z.iso.datetime({ offset: true }),
  tags: z.array(z.string()),
  image: ImageSchema.nullable(),
  authorV2: z.object({ name: z.string() }).nullable(),
  // Aliased `metafield(namespace: "fursd", key: "category")`.
  category: z.object({ reference: z.unknown().nullable() }).nullable(),
});
export type RawArticle = z.infer<typeof RawArticleSchema>;

export const ArticleSchema = z.object({
  handle: z.string().regex(HANDLE_PATTERN, HANDLE_MESSAGE),
  title: z.string().min(1),
  excerpt: z.string(),
  publishedAt: z.iso.datetime({ offset: true }),
  /** Null when the admin has not chosen a category for the story. */
  category: JournalCategorySchema.nullable(),
  tags: z.array(z.string()),
  image: ImageSchema.nullable(),
  author: z.string().nullable(),
  readMinutes: z.number().int().min(1),
});
export type Article = z.infer<typeof ArticleSchema>;

export function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Shortens text at a word boundary, adding an ellipsis when it was cut. */
export function truncateWords(text: string, max = EXCERPT_LENGTH): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max).replace(/[\s,.;:!?-]+$/, "")}…`;
}

/** Validate a Storefront API article node and convert it to a Journal article. */
export function parseArticle(input: unknown): Article {
  const raw = RawArticleSchema.parse(input);
  const reference = raw.category?.reference;

  return ArticleSchema.parse({
    handle: raw.handle,
    title: raw.title.trim(),
    excerpt: truncateWords(raw.excerpt?.trim() || raw.content),
    publishedAt: raw.publishedAt,
    category: reference ? parseCategory(reference) : null,
    tags: raw.tags.map((tag) => tag.trim()).filter(Boolean),
    image: raw.image,
    author: raw.authorV2?.name.trim() || null,
    readMinutes: readingMinutes(raw.content),
  });
}
