import "server-only";

import { ANNOUNCEMENT_DEFAULTS, type Announcement } from "../announcement/schema";

/**
 * DUMMY DATA. The announcement bar until the Shopify Admin API is connected,
 * kept in this server's memory: edits show on the site but are lost on
 * restart. Replace these functions with Admin API calls (metaobjectByHandle,
 * metaobjectUpsert); their signatures stay.
 */
type Stored = Announcement & { version: number };
const globalStore = globalThis as typeof globalThis & { __fursdAnnouncement?: Stored };

const SAMPLE: Stored = {
  ...ANNOUNCEMENT_DEFAULTS,
  isActive: true,
  content: "Discover the FURSD fragrance collection",
  link: "/shop",
  version: 1,
};

export async function getAdminAnnouncement(): Promise<Stored> {
  return (globalStore.__fursdAnnouncement ??= SAMPLE);
}

export async function saveAdminAnnouncement(announcement: Announcement) {
  const { version } = await getAdminAnnouncement();
  globalStore.__fursdAnnouncement = { ...announcement, version: version + 1 };
}
