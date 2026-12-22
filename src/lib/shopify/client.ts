import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getShopifyConfig } from "./config";
import { MOCK_PRODUCTS } from "./mock-products";
import {
  CATALOGUE_QUERY,
  NEW_ARRIVALS_QUERY,
  POPULAR_PRODUCTS_QUERY,
  PRODUCT_BY_HANDLE_QUERY,
  PRODUCTS_QUERY,
} from "./queries";
import { parseProduct, type Product } from "./schema";

/**
 * Cache tag for all catalogue reads. A Shopify product webhook can call
 * revalidateTag(PRODUCTS_TAG) to refresh the storefront immediately.
 */
export const PRODUCTS_TAG = "products";

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

export async function storefrontFetch<T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<T> {
  const config = getShopifyConfig();
  if (!config) throw new Error("Shopify is not configured");

  const res = await fetch(config.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": config.token,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`Storefront API request failed: ${res.status}`);
  }
  const json = (await res.json()) as GraphQLResponse<T>;
  if (json.errors?.length) {
    throw new Error(
      `Storefront API error: ${json.errors.map((e) => e.message).join("; ")}`,
    );
  }
  if (!json.data) throw new Error("Storefront API returned no data");
  return json.data;
}

/**
 * Without SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN set, these
 * return mock products that go through the same schema validation.
 */
export async function getProducts(first = 24): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  if (!getShopifyConfig()) return MOCK_PRODUCTS.map(parseProduct);

  const data = await storefrontFetch<{ products: { nodes: unknown[] } }>(
    PRODUCTS_QUERY,
    { first },
  );
  return data.products.nodes.map(parseProduct);
}

export async function getProductByHandle(
  handle: string,
): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG, `product:${handle}`);

  if (!getShopifyConfig()) {
    const raw = MOCK_PRODUCTS.find(
      (p) => (p as { handle: string }).handle === handle,
    );
    return raw ? parseProduct(raw) : null;
  }

  const data = await storefrontFetch<{ product: unknown | null }>(
    PRODUCT_BY_HANDLE_QUERY,
    { handle },
  );
  return data.product ? parseProduct(data.product) : null;
}

/** Parses each node, leaving out any product that fails validation. */
function parseValid(nodes: unknown[]): Product[] {
  const products: Product[] = [];
  for (const node of nodes) {
    try {
      products.push(parseProduct(node));
    } catch (error) {
      console.error("Skipping invalid product:", error);
    }
  }
  return products;
}

async function fetchNewArrivalNodes(first: number): Promise<unknown[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  // The mock list is in the order the bags were added, so newest is last.
  if (!getShopifyConfig()) return [...MOCK_PRODUCTS].reverse().slice(0, first);

  const data = await storefrontFetch<{ products: { nodes: unknown[] } }>(
    NEW_ARRIVALS_QUERY,
    { first },
  );
  return data.products.nodes;
}

/**
 * The newest products, as Shopify dates them, for the homepage. A Shopify
 * outage returns an empty list, so the section hides instead of breaking.
 */
export async function getNewArrivals(first = 8): Promise<Product[]> {
  try {
    return parseValid(await fetchNewArrivalNodes(first));
  } catch (error) {
    console.error("New arrivals unavailable:", error);
    return [];
  }
}

async function fetchPopularNodes(first: number): Promise<unknown[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  if (!getShopifyConfig()) return MOCK_PRODUCTS.slice(0, first);

  const data = await storefrontFetch<{ products: { nodes: unknown[] } }>(
    POPULAR_PRODUCTS_QUERY,
    { first },
  );
  return data.products.nodes;
}

/**
 * Best-selling products for homepage merchandising. A product that fails
 * validation is left out, and a Shopify outage returns an empty list, so a
 * homepage section can hide itself instead of breaking the page.
 */
export async function getPopularProducts(first = 12): Promise<Product[]> {
  let nodes: unknown[];
  try {
    nodes = await fetchPopularNodes(first);
  } catch (error) {
    console.error("Popular products unavailable:", error);
    return [];
  }

  const products: Product[] = [];
  for (const node of nodes) {
    try {
      products.push(parseProduct(node));
    } catch (error) {
      console.error("Skipping invalid product:", error);
    }
  }
  return products;
}

/** 4 pages of 250: a ceiling far above a boutique catalogue, so a bad cursor can't loop. */
const CATALOGUE_PAGE_SIZE = 250;
const CATALOGUE_MAX_PAGES = 4;

type CataloguePage = {
  products: {
    nodes: unknown[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
};

async function fetchCatalogueNodes(): Promise<unknown[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  if (!getShopifyConfig()) return MOCK_PRODUCTS;

  const nodes: unknown[] = [];
  let after: string | null = null;
  for (let page = 0; page < CATALOGUE_MAX_PAGES; page++) {
    const data: CataloguePage = await storefrontFetch<CataloguePage>(CATALOGUE_QUERY, {
      first: CATALOGUE_PAGE_SIZE,
      after,
    });
    nodes.push(...data.products.nodes);
    if (!data.products.pageInfo.hasNextPage) break;
    after = data.products.pageInfo.endCursor;
  }
  return nodes;
}

/**
 * Every product for the shop page, best sellers first. A product that fails
 * validation is left out. Returns null when Shopify can't be reached, so the
 * page can say so instead of claiming the shop is empty.
 */
export async function getCatalogue(): Promise<Product[] | null> {
  let nodes: unknown[];
  try {
    nodes = await fetchCatalogueNodes();
  } catch (error) {
    console.error("Catalogue unavailable:", error);
    return null;
  }

  const products: Product[] = [];
  for (const node of nodes) {
    try {
      products.push(parseProduct(node));
    } catch (error) {
      console.error("Skipping invalid product:", error);
    }
  }
  return products;
}
