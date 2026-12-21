import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getShopifyConfig } from "../shopify/config";
import { storefrontFetch } from "../shopify/client";
import {
  ANNOUNCEMENT_METAOBJECT_HANDLE,
  ANNOUNCEMENT_METAOBJECT_TYPE,
  parseAnnouncementMetaobject,
  type PublicAnnouncement,
} from "./schema";

/** Call revalidateTag(ANNOUNCEMENT_TAG) after saving, to show changes at once. */
export const ANNOUNCEMENT_TAG = "announcement";

const ANNOUNCEMENT_QUERY = /* GraphQL */ `
  query AnnouncementBar($handle: MetaobjectHandleInput!) {
    metaobject(handle: $handle) {
      fields { key value }
    }
  }
`;

/** Placeholder used until a Shopify store is connected. */
const MOCK_ANNOUNCEMENT = {
  fields: [
    { key: "is_active", value: "true" },
    { key: "content", value: "Discover the FURSD fragrance collection" },
    { key: "link", value: "/" },
    { key: "speed", value: "40" },
    { key: "background", value: "#6C502D" },
    { key: "text_color", value: "#F8F5EF" },
    { key: "direction", value: "left" },
  ],
};

async function fetchRawAnnouncement(): Promise<unknown> {
  "use cache";
  // Edits made in Shopify Admin appear within about a minute.
  cacheLife("minutes");
  cacheTag(ANNOUNCEMENT_TAG);

  if (!getShopifyConfig()) return MOCK_ANNOUNCEMENT;

  const data = await storefrontFetch<{ metaobject: unknown }>(
    ANNOUNCEMENT_QUERY,
    {
      handle: {
        type: ANNOUNCEMENT_METAOBJECT_TYPE,
        handle: ANNOUNCEMENT_METAOBJECT_HANDLE,
      },
    },
  );
  return data.metaobject;
}

/**
 * The active announcement, or null. A missing, switched-off or invalid entry,
 * or a Shopify outage, hides the bar instead of breaking the page.
 */
export async function getActiveAnnouncement(): Promise<PublicAnnouncement | null> {
  try {
    return parseAnnouncementMetaobject(await fetchRawAnnouncement());
  } catch (error) {
    console.error("Announcement bar hidden:", error);
    return null;
  }
}
