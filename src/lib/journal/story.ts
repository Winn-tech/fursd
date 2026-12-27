import { parseDocument } from "htmlparser2";
import { z } from "zod";

import { parseArticle, RawArticleSchema, slugify, type Article } from "./schema";

/**
 * A full Journal story: the article plus its body.
 *
 * The body arrives from Shopify as HTML written in its editor. It is converted
 * to a small tree of allowed tags, never injected as HTML, so pasted scripts,
 * styles and unsafe links cannot reach the page and every element gets
 * FURSD's own styling (see components/journal/story-body.tsx).
 */

const KEPT_TAGS = [
  "p", "h2", "h3", "ul", "ol", "li", "blockquote", "figure", "figcaption", "hr", "br",
  "strong", "em", "a", "img", "table", "thead", "tbody", "tr", "th", "td",
] as const;
export type StoryTag = (typeof KEPT_TAGS)[number];

export type StoryElement = {
  tag: StoryTag;
  children: StoryNode[];
  /** Headings only: the anchor for "In this story". */
  id?: string;
  /** Links only. Site links are paths starting "/" or "#". */
  href?: string;
  /** Images only. */
  image?: { src: string; alt: string; width: number | null; height: number | null };
};
export type StoryNode = string | StoryElement;

export type StoryHeading = { id: string; text: string };
export type StoryBody = {
  nodes: StoryNode[];
  /** The main (h2) headings, in order. */
  headings: StoryHeading[];
};

/** The page's own title is the h1, so body headings start at h2. */
const RENAMED: Record<string, StoryTag> = { h1: "h2", h4: "h3", h5: "h3", h6: "h3", b: "strong", i: "em" };
/** Dropped with everything inside them. Other unknown tags keep their contents. */
const DROPPED = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template", "form", "svg", "video", "audio", "head"]);
const INLINE = new Set<StoryTag>(["strong", "em", "a", "br"]);
const LINK_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

const kept = new Set<string>(KEPT_TAGS);
const BASE = "https://fursd.invalid";

function safeHref(value: string | undefined): string | undefined {
  const href = value?.trim();
  if (!href) return undefined;
  if (href.startsWith("#")) return href;
  try {
    const url = new URL(href, BASE);
    if (url.origin === BASE) return `${url.pathname}${url.search}${url.hash}`;
    return LINK_PROTOCOLS.has(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function safeImageSrc(value: string | undefined): string | undefined {
  try {
    const url = new URL(value?.trim() ?? "", BASE);
    return url.protocol === "https:" && url.origin !== BASE ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function pixels(value: string | undefined): number | null {
  const size = Number.parseInt(value ?? "", 10);
  return size > 0 ? size : null;
}

type DomNode = ReturnType<typeof parseDocument>["children"][number];

function convert(node: DomNode): StoryNode[] {
  if (node.type === "text") return [node.data.replace(/\s+/g, " ")];
  if (!("name" in node) || !("attribs" in node)) return [];
  if (DROPPED.has(node.name)) return [];

  const children = node.children.flatMap(convert);
  const tag = RENAMED[node.name] ?? node.name;
  if (!kept.has(tag)) return children;

  if (tag === "img") {
    const src = safeImageSrc(node.attribs.src);
    if (!src) return [];
    const { alt = "", width, height } = node.attribs;
    return [{ tag, children: [], image: { src, alt: alt.trim(), width: pixels(width), height: pixels(height) } }];
  }
  if (tag === "a") {
    const href = safeHref(node.attribs.href);
    return href ? [{ tag, href, children }] : children;
  }
  return [{ tag: tag as StoryTag, children }];
}

export function storyText(nodes: StoryNode[]): string {
  return nodes.map((node) => (typeof node === "string" ? node : storyText(node.children))).join("");
}

function hasContent(node: StoryNode): boolean {
  if (typeof node === "string") return node.trim() !== "";
  return node.tag === "img" || node.tag === "hr" || node.children.some(hasContent);
}

/** Wraps loose text between blocks in paragraphs, and drops the editor's empty ones. */
function toBlocks(nodes: StoryNode[]): StoryElement[] {
  const blocks: StoryElement[] = [];
  let loose: StoryNode[] = [];
  const flush = () => {
    if (loose.some(hasContent)) blocks.push({ tag: "p", children: loose });
    loose = [];
  };
  for (const node of nodes) {
    if (typeof node === "string" || INLINE.has(node.tag)) {
      loose.push(node);
      continue;
    }
    flush();
    if (hasContent(node)) blocks.push(node);
  }
  flush();
  return blocks;
}

export function parseStoryBody(html: string): StoryBody {
  const nodes = toBlocks(parseDocument(html).children.flatMap(convert));
  const headings: StoryHeading[] = [];
  const used = new Set<string>();

  for (const node of nodes) {
    if (node.tag !== "h2" && node.tag !== "h3") continue;
    const text = storyText(node.children).trim();
    const base = slugify(text) || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    node.id = id;
    if (node.tag === "h2") headings.push({ id, text });
  }
  return { nodes, headings };
}

export const RawStorySchema = RawArticleSchema.extend({
  contentHtml: z.string(),
  seo: z.object({ title: z.string().nullable(), description: z.string().nullable() }).nullable(),
});

export type Story = Article & {
  body: StoryBody;
  /** The post's search engine listing, falling back to its title and excerpt. */
  seo: { title: string; description: string };
};

/** Validate a Storefront API article that includes its body. */
export function parseStory(input: unknown): Story {
  const raw = RawStorySchema.parse(input);
  const article = parseArticle(raw);
  return {
    ...article,
    body: parseStoryBody(raw.contentHtml),
    seo: {
      title: raw.seo?.title?.trim() || article.title,
      description: raw.seo?.description?.trim() || article.excerpt,
    },
  };
}
