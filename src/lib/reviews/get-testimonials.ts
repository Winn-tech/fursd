import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getShopifyConfig } from "../shopify/config";
import { storefrontFetch } from "../shopify/client";
import { MOCK_TESTIMONIALS } from "./mock-testimonials";
import { parseTestimonial, TESTIMONIAL_TYPE, type Testimonial } from "./schema";

/** Call revalidateTag(TESTIMONIALS_TAG) after saving a review, to show it at once. */
export const TESTIMONIALS_TAG = "testimonials";

const TESTIMONIALS_QUERY = /* GraphQL */ `
  query Testimonials($type: String!, $first: Int!) {
    metaobjects(type: $type, first: $first, sortKey: "updated_at", reverse: true) {
      nodes {
        handle
        fields {
          key
          value
          reference {
            ... on Product {
              handle
              title
            }
          }
        }
      }
    }
  }
`;

async function fetchTestimonialNodes(first: number): Promise<unknown[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TESTIMONIALS_TAG);

  if (!getShopifyConfig()) return MOCK_TESTIMONIALS.slice(0, first);

  const data = await storefrontFetch<{ metaobjects: { nodes: unknown[] } }>(TESTIMONIALS_QUERY, {
    type: TESTIMONIAL_TYPE,
    first,
  });
  return data.metaobjects.nodes;
}

export type Testimonials = {
  items: Testimonial[];
  /** True while showing placeholder reviews because no store is connected. */
  isSample: boolean;
};

/**
 * The newest customer reviews. Incomplete entries are skipped, and a Shopify
 * outage returns none, so the section hides instead of breaking the page.
 */
export async function getTestimonials(first = 8): Promise<Testimonials> {
  const isSample = !getShopifyConfig();
  try {
    const nodes = await fetchTestimonialNodes(first);
    const items = nodes.map(parseTestimonial).filter((t): t is Testimonial => t !== null);
    return { items, isSample };
  } catch (error) {
    console.error("Reviews unavailable:", error);
    return { items: [], isSample };
  }
}
