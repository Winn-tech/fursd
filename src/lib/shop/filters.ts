import { z } from "zod";

import {
  SCENT_FAMILIES,
  SPACES,
  type Product,
  type ScentFamily,
  type Space,
} from "../shopify/schema";

/**
 * Shop page filters live in the URL (/shop?space=cars&scent=woody&sort=price-asc)
 * so every view can be linked, bookmarked and used without JavaScript.
 */

export const SORTS = ["best-selling", "price-asc", "price-desc", "name"] as const;
export type Sort = (typeof SORTS)[number];
export const SORT_LABELS: Record<Sort, string> = {
  "best-selling": "Best sellers",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
  name: "Name, A to Z",
};
const DEFAULT_SORT: Sort = "best-selling";

export type ShopQuery = {
  space: Space | null;
  scent: ScentFamily | null;
  sort: Sort;
};

type RawParams = Record<string, string | string[] | undefined>;

/** The first value of a query parameter, lower-cased and trimmed. */
function first(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim().toLowerCase() || undefined;
}

const SpaceParam = z.enum(SPACES);
const SortParam = z.enum(SORTS);

/** Scent families appear lower-case in URLs: ?scent=woody. */
function toScent(value: string | undefined): ScentFamily | null {
  return SCENT_FAMILIES.find((family) => family.toLowerCase() === value) ?? null;
}

/** Reads the URL. Unknown or malformed values are ignored, never an error. */
export function parseShopQuery(params: RawParams): ShopQuery {
  const space = SpaceParam.safeParse(first(params.space));
  const sort = SortParam.safeParse(first(params.sort));
  return {
    space: space.success ? space.data : null,
    scent: toScent(first(params.scent)),
    sort: sort.success ? sort.data : DEFAULT_SORT,
  };
}

/** Builds a shop URL, leaving out anything at its default so links stay short. */
export function shopHref(query: ShopQuery, change: Partial<ShopQuery> = {}): string {
  const next = { ...query, ...change };
  const params = new URLSearchParams();
  if (next.space) params.set("space", next.space);
  if (next.scent) params.set("scent", next.scent.toLowerCase());
  if (next.sort !== DEFAULT_SORT) params.set("sort", next.sort);
  const search = params.toString();
  return search ? `/shop?${search}` : "/shop";
}

export function isFiltered(query: ShopQuery): boolean {
  return query.space !== null || query.scent !== null;
}

function matches(product: Product, space: Space | null, scent: ScentFamily | null) {
  const { fragrance } = product;
  return (
    (space === null || fragrance.spaces.includes(space)) &&
    (scent === null || fragrance.scentFamily === scent)
  );
}

const byPrice = (a: Product, b: Product) =>
  Number(a.fromPrice.amount) - Number(b.fromPrice.amount);

/**
 * Filters and sorts. The catalogue arrives best sellers first, so that sort
 * keeps the incoming order. Sold-out bags always move to the end.
 */
export function applyShopQuery(products: Product[], query: ShopQuery): Product[] {
  const result = products.filter((product) => matches(product, query.space, query.scent));

  if (query.sort === "price-asc") result.sort(byPrice);
  if (query.sort === "price-desc") result.sort((a, b) => byPrice(b, a));
  if (query.sort === "name") result.sort((a, b) => a.title.localeCompare(b.title));

  // Array.prototype.sort is stable, so this keeps the order chosen above.
  return result.sort((a, b) => Number(b.availableForSale) - Number(a.availableForSale));
}

/**
 * How many bags each option would show, given the other filter. A space count
 * respects the chosen scent, and a scent count respects the chosen space.
 */
export function facetCounts(products: Product[], query: ShopQuery) {
  const spaces = Object.fromEntries(SPACES.map((s) => [s, 0])) as Record<Space, number>;
  const scents = Object.fromEntries(SCENT_FAMILIES.map((f) => [f, 0])) as Record<ScentFamily, number>;
  let allSpaces = 0;
  let allScents = 0;

  for (const product of products) {
    const { scentFamily, spaces: productSpaces } = product.fragrance;
    if (matches(product, null, query.scent)) {
      allSpaces++;
      for (const space of productSpaces) spaces[space]++;
    }
    if (matches(product, query.space, null)) {
      allScents++;
      if (scentFamily) scents[scentFamily]++;
    }
  }
  return { spaces, scents, allSpaces, allScents };
}
