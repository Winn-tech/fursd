/**
 * Pinned Storefront API version. Shopify releases a version each quarter and
 * supports each for at least 12 months; bump deliberately and re-run tests.
 */
export const SHOPIFY_API_VERSION = "2026-10";

export type ShopifyConfig = { endpoint: string; token: string };

/** Returns null when Shopify is not configured, so the app falls back to mock data. */
export function getShopifyConfig(): ShopifyConfig | null {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  if (!domain || !token) return null;
  return {
    endpoint: `https://${domain}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    token,
  };
}

/**
 * Shopify's hosted customer accounts page (Settings > Customer accounts > URL).
 * Null until it is set, or if it isn't an https address.
 */
export function getCustomerAccountUrl(): string | null {
  const url = process.env.SHOPIFY_CUSTOMER_ACCOUNT_URL?.trim();
  return url && URL.canParse(url) && new URL(url).protocol === "https:" ? url : null;
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}
