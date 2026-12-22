import {
  FRAGRANCE_METAFIELD_KEYS,
  FRAGRANCE_METAFIELD_NAMESPACE,
  REVIEW_METAFIELD_KEYS,
  REVIEW_METAFIELD_NAMESPACE,
} from "./schema";

const IMAGE_FIELDS = /* GraphQL */ `url altText width height`;

const identifiers = (namespace: string, keys: readonly string[]) =>
  keys.map((key) => `{ namespace: "${namespace}", key: "${key}" }`).join(", ");

/** Every product query selects these fields; they match RawProductSchema. */
const PRODUCT_FIELDS = /* GraphQL */ `
  id
  handle
  title
  description
  descriptionHtml
  vendor
  productType
  tags
  availableForSale
  priceRange { minVariantPrice { amount currencyCode } }
  featuredImage { ${IMAGE_FIELDS} }
  images(first: 10) { nodes { ${IMAGE_FIELDS} } }
  options { name values }
  variants(first: 50) {
    nodes {
      id
      title
      availableForSale
      price { amount currencyCode }
      selectedOptions { name value }
      image { ${IMAGE_FIELDS} }
    }
  }
  fragranceMetafields: metafields(identifiers: [${identifiers(
    FRAGRANCE_METAFIELD_NAMESPACE,
    FRAGRANCE_METAFIELD_KEYS,
  )}]) {
    key
    value
  }
  reviewMetafields: metafields(identifiers: [${identifiers(
    REVIEW_METAFIELD_NAMESPACE,
    REVIEW_METAFIELD_KEYS,
  )}]) {
    key
    value
  }
`;

export const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($first: Int!) {
    products(first: $first) {
      nodes { ${PRODUCT_FIELDS} }
    }
  }
`;

/** Best sellers first, as Shopify ranks them from real orders. */
export const POPULAR_PRODUCTS_QUERY = /* GraphQL */ `
  query PopularProducts($first: Int!) {
    products(first: $first, sortKey: BEST_SELLING) {
      nodes { ${PRODUCT_FIELDS} }
    }
  }
`;

/** Newest first, by the date each product was created in Shopify. */
export const NEW_ARRIVALS_QUERY = /* GraphQL */ `
  query NewArrivals($first: Int!) {
    products(first: $first, sortKey: CREATED_AT, reverse: true) {
      nodes { ${PRODUCT_FIELDS} }
    }
  }
`;

/**
 * The whole catalogue for the shop page, best sellers first, one page of up
 * to 250 products at a time (the Storefront API maximum).
 */
export const CATALOGUE_QUERY = /* GraphQL */ `
  query Catalogue($first: Int!, $after: String) {
    products(first: $first, after: $after, sortKey: BEST_SELLING) {
      nodes { ${PRODUCT_FIELDS} }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export const PRODUCT_BY_HANDLE_QUERY = /* GraphQL */ `
  query ProductByHandle($handle: String!) {
    product(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;
