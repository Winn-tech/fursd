import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getShopifyConfig } from "../shopify/config";
import { storefrontFetch } from "../shopify/client";
import { MOCK_ARTICLES } from "./mock-articles";
import {
  ARTICLE_CATEGORY_METAFIELD,
  JOURNAL_BLOG_HANDLE,
  parseArticle,
  type Article,
} from "./schema";
import { parseStory, type Story } from "./story";

/** Call revalidateTag(JOURNAL_TAG) after publishing, to show a story at once. */
export const JOURNAL_TAG = "journal";

const IMAGE_FIELDS = /* GraphQL */ `url altText width height`;

const ARTICLE_FIELDS = /* GraphQL */ `
  handle
  title
  excerpt
  content
  publishedAt
  tags
  image { ${IMAGE_FIELDS} }
  authorV2 { name }
  category: metafield(
    namespace: "${ARTICLE_CATEGORY_METAFIELD.namespace}"
    key: "${ARTICLE_CATEGORY_METAFIELD.key}"
  ) {
    reference {
      ... on Metaobject {
        handle
        fields { key value }
      }
    }
  }
`;

const LATEST_ARTICLES_QUERY = /* GraphQL */ `
  query LatestArticles($handle: String!, $first: Int!) {
    blog(handle: $handle) {
      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {
        nodes { ${ARTICLE_FIELDS} }
      }
    }
  }
`;

const ARTICLE_BY_HANDLE_QUERY = /* GraphQL */ `
  query ArticleByHandle($blog: String!, $handle: String!) {
    blog(handle: $blog) {
      articleByHandle(handle: $handle) {
        ${ARTICLE_FIELDS}
        contentHtml
        seo { title description }
      }
    }
  }
`;

async function fetchLatestNodes(first: number): Promise<unknown[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(JOURNAL_TAG);

  if (!getShopifyConfig()) return MOCK_ARTICLES.slice(0, first);

  const data = await storefrontFetch<{
    blog: { articles: { nodes: unknown[] } } | null;
  }>(LATEST_ARTICLES_QUERY, { handle: JOURNAL_BLOG_HANDLE, first });
  return data.blog?.articles.nodes ?? [];
}

/**
 * The newest Journal stories. A missing blog, an invalid article or a Shopify
 * outage leaves stories out instead of breaking the page.
 */
export async function getLatestArticles(first = 3): Promise<Article[]> {
  let nodes: unknown[];
  try {
    nodes = await fetchLatestNodes(first);
  } catch (error) {
    console.error("Journal stories unavailable:", error);
    return [];
  }

  const articles: Article[] = [];
  for (const node of nodes) {
    try {
      articles.push(parseArticle(node));
    } catch (error) {
      console.error("Skipping invalid article:", error);
    }
  }
  return articles;
}

async function fetchStoryNode(handle: string): Promise<unknown> {
  "use cache";
  cacheLife("hours");
  cacheTag(JOURNAL_TAG, `story:${handle}`);

  if (!getShopifyConfig()) {
    return MOCK_ARTICLES.find((a) => (a as { handle: string }).handle === handle) ?? null;
  }

  const data = await storefrontFetch<{ blog: { articleByHandle: unknown } | null }>(
    ARTICLE_BY_HANDLE_QUERY,
    { blog: JOURNAL_BLOG_HANDLE, handle },
  );
  return data.blog?.articleByHandle ?? null;
}

/**
 * One story with its body, or null when there is no such story. A Shopify
 * outage throws, so a real story is never reported as "not found".
 */
export async function getStory(handle: string): Promise<Story | null> {
  const node = await fetchStoryNode(handle);
  return node ? parseStory(node) : null;
}
