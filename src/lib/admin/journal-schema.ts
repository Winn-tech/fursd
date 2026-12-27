import { z } from "zod";

import { NAV_LINKS } from "../site";
import { readingMinutes, type JournalCategory } from "../journal/schema";

/**
 * A Journal story as the admin edits it. Mirrors what will be written to
 * Shopify: the blog post, its search engine listing and the fursd.category
 * metafield.
 */
export const STORY_STATUSES = ["published", "draft"] as const;
export type StoryStatus = (typeof STORY_STATUSES)[number];

/** What the list shows. A published story with a future date is "scheduled". */
export const STORY_STATES = ["published", "scheduled", "draft"] as const;
export type StoryState = (typeof STORY_STATES)[number];
export const STORY_STATE_LABELS: Record<StoryState, string> = {
  published: "Published",
  scheduled: "Scheduled",
  draft: "Draft",
};

export const EXCERPT_MAX = 300;
export const SEO_TITLE_MAX = 70;
export const SEO_DESCRIPTION_MAX = 160;
const BODY_MAX = 200_000;

/** The post without its tags, as Shopify's `content` field gives it. */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function isRealDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const StoryInputSchema = z
  .object({
    title: z.string().trim().min(1, "Give the story a title.").max(150),
    handle: z
      .string()
      .trim()
      .toLowerCase()
      .max(100)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens, like notes-on-cedarwood."),
    excerpt: z.string().trim().max(EXCERPT_MAX, `Keep the summary under ${EXCERPT_MAX} characters.`),
    html: z.string().max(BODY_MAX, "This story is too long to save."),
    status: z.enum(STORY_STATUSES),
    /** "2026-12-27", or empty for "when it is published". */
    publishDate: z
      .string()
      .trim()
      .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && isRealDate(v)), "Choose a valid date."),
    categoryHandle: z
      .string()
      .trim()
      .transform((v) => v || null),
    author: z.string().trim().max(80),
    seoTitle: z.string().trim().max(SEO_TITLE_MAX),
    seoDescription: z.string().trim().max(SEO_DESCRIPTION_MAX),
  })
  // Drafts can be saved half-written; a published story needs something to read.
  .refine((s) => s.status === "draft" || plainText(s.html) !== "", {
    message: "Write the story before publishing it, or save it as a draft.",
    path: ["html"],
  });
export type StoryInput = z.infer<typeof StoryInputSchema>;

export type AdminStory = Omit<StoryInput, "publishDate"> & {
  id: string;
  /** Null until a draft is given a date or published. */
  publishedAt: string | null;
  updatedAt: string;
};

export function readStoryForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");
  return StoryInputSchema.safeParse({
    title: text("title"),
    handle: text("handle"),
    excerpt: text("excerpt"),
    html: text("html"),
    status: text("status"),
    publishDate: text("publishDate"),
    categoryHandle: text("categoryHandle"),
    author: text("author"),
    seoTitle: text("seoTitle"),
    seoDescription: text("seoDescription"),
  });
}

/**
 * Turns the form's date into a moment. An unchanged date keeps its original
 * time, today means now, and any other day means 9:00 UTC.
 */
export function resolvePublishedAt(
  input: Pick<StoryInput, "status" | "publishDate">,
  existing: string | null,
  now: Date,
): string | null {
  const { publishDate, status } = input;
  if (!publishDate) return status === "published" ? now.toISOString() : null;
  if (existing?.startsWith(publishDate)) return existing;
  if (now.toISOString().startsWith(publishDate)) return now.toISOString();
  return `${publishDate}T09:00:00.000Z`;
}

export function storyState(story: Pick<AdminStory, "status" | "publishedAt">, now: number): StoryState {
  if (story.status === "draft") return "draft";
  return story.publishedAt && Date.parse(story.publishedAt) > now ? "scheduled" : "published";
}

/** The story in the Storefront API's shape, so a preview uses the real page's code. */
export function toStorefrontArticle(story: AdminStory, category: JournalCategory | null, now: Date) {
  const content = plainText(story.html);
  return {
    handle: story.handle,
    title: story.title,
    excerpt: story.excerpt || null,
    content,
    contentHtml: story.html,
    seo: { title: story.seoTitle || null, description: story.seoDescription || null },
    publishedAt: story.publishedAt ?? now.toISOString(),
    tags: [],
    image: null,
    authorV2: story.author ? { name: story.author } : null,
    category: category && {
      reference: {
        handle: category.handle,
        fields: [
          { key: "title", value: category.title },
          { key: "description", value: category.description },
          { key: "sort_order", value: String(category.sortOrder) },
        ],
      },
    },
  };
}

export function wordCount(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return { words, minutes: readingMinutes(text) };
}

const MENU_CATEGORIES = new Set(
  NAV_LINKS.flatMap((link) => link.children)
    .map((child) => /^\/journal#(.+)$/.exec(child.href)?.[1])
    .filter((handle) => handle !== undefined),
);

/** The site menu links straight to some categories; deleting one would leave a dead link. */
export function isInSiteMenu(categoryHandle: string) {
  return MENU_CATEGORIES.has(categoryHandle);
}
