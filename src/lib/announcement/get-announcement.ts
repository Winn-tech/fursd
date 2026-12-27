import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { getAdminAnnouncement } from "../admin/announcement-store";
import { getShopifyConfig } from "../shopify/config";
import { storefrontFetch } from "../shopify/client";
import {
  ANNOUNCEMENT_METAOBJECT_HANDLE,
  ANNOUNCEMENT_METAOBJECT_TYPE,
  parseAnnouncementMetaobject,
  toAnnouncementMetaobject,
  type PublicAnnouncement,
} from "./schema";

/** Expired after the admin saves, to show changes at once. */
export const ANNOUNCEMENT_TAG = "announcement";

const ANNOUNCEMENT_QUERY = /* GraphQL */ `
  query AnnouncementBar($handle: MetaobjectHandleInput!) {
    metaobject(handle: $handle) {
      fields { key value }
    }
  }
`;

async function fetchRawAnnouncement(): Promise<unknown> {
  "use cache";
  // Edits made in Shopify Admin appear within about a minute.
  cacheLife("minutes");
  cacheTag(ANNOUNCEMENT_TAG);

  // Until a store is connected, the site shows the admin's sample bar.
  if (!getShopifyConfig()) return toAnnouncementMetaobject(await getAdminAnnouncement());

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
