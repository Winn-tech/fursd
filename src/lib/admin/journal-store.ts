import "server-only";

import { io } from "next/cache";

import { MOCK_ARTICLES, MOCK_CATEGORIES } from "../journal/mock-articles";
import { parseCategory, type JournalCategory, type JournalCategoryInput } from "../journal/schema";
import { RawStorySchema } from "../journal/story";
import { resolvePublishedAt, storyState, type AdminStory, type StoryInput, type StoryState } from "./journal-schema";

/**
 * DUMMY DATA. The admin's Journal until the Shopify Admin API is connected:
 * seeded from the sample stories and kept in this server's memory, so edits
 * last until the server restarts. Replace these functions with Admin API
 * calls (articleCreate, articleUpdate, articleDelete, metaobjectUpsert,
 * metaobjectDelete); their signatures stay.
 *
 * Before connecting: the editor keeps text, links and tables but not images
 * inside a post, so add image support first or saving would remove them.
 */
type Store = {
  stories: Map<string, AdminStory>;
  /** By handle, which never changes once a category exists. */
  categories: Map<string, JournalCategory>;
  nextId: number;
};
const globalStore = globalThis as typeof globalThis & { __fursdAdminJournal?: Store };

function seed(): Store {
  const categories = new Map<string, JournalCategory>();
  for (const raw of Object.values(MOCK_CATEGORIES)) {
    const category = parseCategory(raw);
    if (category) categories.set(category.handle, category);
  }

  const stories = new Map<string, AdminStory>();
  let nextId = 7001;
  for (const input of MOCK_ARTICLES) {
    const raw = RawStorySchema.parse(input);
    const id = `gid://shopify/Article/${nextId++}`;
    stories.set(id, {
      id,
      title: raw.title,
      handle: raw.handle,
      excerpt: raw.excerpt ?? "",
      html: raw.contentHtml.trim(),
      status: "published",
      publishedAt: raw.publishedAt,
      categoryHandle: parseCategory(raw.category?.reference)?.handle ?? null,
      author: raw.authorV2?.name ?? "",
      seoTitle: raw.seo?.title ?? "",
      seoDescription: raw.seo?.description ?? "",
      updatedAt: raw.publishedAt,
    });
  }
  return { stories, categories, nextId };
}

function store(): Store {
  return (globalStore.__fursdAdminJournal ??= seed());
}

/** A story with its state (published, scheduled or draft) at the time it was read. */
export type ListedStory = AdminStory & { state: StoryState };

/** Undated drafts first (still being written), then newest first. */
export async function listAdminStories(): Promise<ListedStory[]> {
  await io();
  const now = Date.now();
  const stories = [...store().stories.values()].map((s) => ({ ...s, state: storyState(s, now) }));
  return stories.sort((a, b) => {
    if (!a.publishedAt || !b.publishedAt) {
      if (a.publishedAt) return 1;
      if (b.publishedAt) return -1;
      return b.updatedAt.localeCompare(a.updatedAt);
    }
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });
}

export async function getAdminStory(id: string): Promise<ListedStory | null> {
  await io();
  const story = store().stories.get(id);
  return story ? { ...story, state: storyState(story, Date.now()) } : null;
}

export async function isStoryHandleTaken(handle: string, exceptId?: string) {
  return [...store().stories.values()].some((s) => s.handle === handle && s.id !== exceptId);
}

/** Creates (no id) or updates a story and returns it. */
export async function saveAdminStory({ publishDate, ...input }: StoryInput, id?: string): Promise<AdminStory> {
  const s = store();
  const existing = id ? s.stories.get(id) : undefined;
  if (id && !existing) throw new Error("Story not found");

  const now = new Date();
  const story: AdminStory = {
    ...input,
    id: existing?.id ?? `gid://shopify/Article/${s.nextId++}`,
    publishedAt: resolvePublishedAt({ status: input.status, publishDate }, existing?.publishedAt ?? null, now),
    updatedAt: now.toISOString(),
  };
  s.stories.set(story.id, story);
  return story;
}

export async function deleteAdminStory(id: string) {
  store().stories.delete(id);
}

/** In the order the Journal page shows them. */
export async function listCategories(): Promise<JournalCategory[]> {
  await io();
  return [...store().categories.values()].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}

export async function getCategory(handle: string): Promise<JournalCategory | null> {
  await io();
  return store().categories.get(handle) ?? null;
}

/** Adds a category at the end, or updates one, which keeps its place. */
export async function saveCategoryEntry(input: Pick<JournalCategoryInput, "handle" | "title" | "description">) {
  const { categories } = store();
  const last = Math.max(0, ...[...categories.values()].map((c) => c.sortOrder));
  categories.set(input.handle, {
    handle: input.handle,
    title: input.title,
    description: input.description || null,
    sortOrder: categories.get(input.handle)?.sortOrder ?? last + 1,
  });
}

/** Moves a category one place up (-1) or down (1) and renumbers the list. */
export async function moveCategoryEntry(handle: string, step: -1 | 1) {
  const list = await listCategories();
  const from = list.findIndex((c) => c.handle === handle);
  const to = from + step;
  if (from < 0 || to < 0 || to >= list.length) return;
  [list[from], list[to]] = [list[to], list[from]];
  const { categories } = store();
  list.forEach((c, i) => categories.set(c.handle, { ...c, sortOrder: i + 1 }));
}

/** Its stories stay, without a category, in the Journal's closing "Notes" chapter. */
export async function deleteCategoryEntry(handle: string) {
  const { categories, stories } = store();
  categories.delete(handle);
  for (const [id, story] of stories) {
    if (story.categoryHandle === handle) stories.set(id, { ...story, categoryHandle: null });
  }
}
