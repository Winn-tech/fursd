/**
 * The assistant writes links as [Label](/path). Only links to FURSD product
 * pages, the shop (optionally filtered by space) and the Journal become real
 * links; anything else, including outside sites, stays plain text.
 */
const INTERNAL_LINK =
  /\[([^\]\n]{1,120})\]\((\/products\/[a-z0-9]+(?:-[a-z0-9]+)*|\/shop(?:\?space=(?:closets|drawers|dressers|cars|home))?|\/journal(?:#[a-z0-9]+(?:-[a-z0-9]+)*)?)\)/g;

export type Segment = { type: "text"; text: string } | { type: "link"; label: string; href: string };

export function splitLinks(content: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;
  for (const match of content.matchAll(INTERNAL_LINK)) {
    const [full, label, href] = match;
    if (match.index > lastIndex) segments.push({ type: "text", text: content.slice(lastIndex, match.index) });
    segments.push({ type: "link", label, href });
    lastIndex = match.index + full.length;
  }
  if (lastIndex < content.length) segments.push({ type: "text", text: content.slice(lastIndex) });
  return segments;
}

const PRODUCT_PATH = /^\/products\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;

/** The products a reply links to, in order of first mention, without repeats. */
export function productHandles(content: string, max: number): string[] {
  const handles: string[] = [];
  for (const segment of splitLinks(content)) {
    if (segment.type !== "link") continue;
    const handle = PRODUCT_PATH.exec(segment.href)?.[1];
    if (handle && !handles.includes(handle)) handles.push(handle);
    if (handles.length === max) break;
  }
  return handles;
}
