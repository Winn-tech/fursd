import { z } from "zod";

/**
 * Announcement bar settings.
 *
 * Stored in Shopify as a single metaobject entry (type below, handle
 * "storefront"), so it can be edited in Shopify Admin > Content > Metaobjects
 * today and from the FURSD admin dashboard later. See docs/shopify-setup.md.
 */
export const ANNOUNCEMENT_METAOBJECT_TYPE = "fursd_announcement_bar";
export const ANNOUNCEMENT_METAOBJECT_HANDLE = "storefront";

export const ANNOUNCEMENT_DEFAULTS = {
  speed: 40,
  background: "#6C502D",
  textColor: "#F8F5EF",
  direction: "left",
} as const;

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour, e.g. #1A1A1A");

/**
 * A link is either a path on this site or a secure https:// URL. A plain URL
 * check would also accept javascript: and data: addresses, so every read and
 * write path uses this. Empty values become null (no link).
 */
export const announcementLinkSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() ? value.trim() : null),
  z
    .string()
    .max(2000)
    .nullable()
    .refine(
      (value) =>
        value === null ||
        (value.startsWith("/") && !value.startsWith("//")) ||
        /^https:\/\//i.test(value),
      "Use a site path starting with / or a secure https:// URL",
    ),
);

export const AnnouncementSchema = z.object({
  isActive: z.boolean(),
  content: z.string().trim().min(1, "Message is required").max(500),
  /** Seconds for the message to scroll across once. */
  speed: z.coerce.number().int().min(10).max(1000),
  background: hexColor,
  textColor: hexColor,
  direction: z.enum(["left", "right"]),
  link: announcementLinkSchema,
});
export type Announcement = z.infer<typeof AnnouncementSchema>;

/** What the storefront needs; only active announcements are ever public. */
export type PublicAnnouncement = Omit<Announcement, "isActive">;

const RawMetaobjectSchema = z.object({
  fields: z.array(z.object({ key: z.string(), value: z.string().nullable() })),
});

/**
 * Convert the Storefront API metaobject into a public announcement.
 * Returns null when there is no entry or it is switched off; throws when an
 * active entry has invalid settings.
 */
export function parseAnnouncementMetaobject(
  input: unknown,
): PublicAnnouncement | null {
  if (input == null) return null;

  const fields = new Map<string, string>();
  for (const field of RawMetaobjectSchema.parse(input).fields) {
    if (field.value !== null) fields.set(field.key, field.value);
  }
  if (fields.get("is_active") !== "true") return null;

  const announcement = AnnouncementSchema.parse({
    isActive: true,
    content: fields.get("content") ?? "",
    speed: fields.get("speed") ?? ANNOUNCEMENT_DEFAULTS.speed,
    background: fields.get("background") ?? ANNOUNCEMENT_DEFAULTS.background,
    textColor: fields.get("text_color") ?? ANNOUNCEMENT_DEFAULTS.textColor,
    direction: (
      fields.get("direction") ?? ANNOUNCEMENT_DEFAULTS.direction
    ).toLowerCase(),
    link: fields.get("link") ?? null,
  });

  return {
    content: announcement.content,
    speed: announcement.speed,
    background: announcement.background,
    textColor: announcement.textColor,
    direction: announcement.direction,
    link: announcement.link,
  };
}
