import { DETAILS, type DetailKey } from "./details";

/**
 * Help and legal copy is plain text with two extras:
 *   {returnWindow}          a business detail from details.ts
 *   [Contact us](/contact)  a link to a page on this site
 */
export type Segment =
  | { type: "text"; text: string }
  | { type: "link"; text: string; href: string }
  /** A detail nobody has filled in yet. */
  | { type: "missing"; ask: string };

type Details = Record<string, { value: string; ask: string }>;

const TOKEN = /\{(\w+)\}|\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** Pass null for details to read links only, e.g. in text the admin writes. */
export function parseRichText(text: string, details: Details | null = DETAILS): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [whole, key, label, href] = match;
    if (!href && !details) continue;
    if (match.index > last) segments.push({ type: "text", text: text.slice(last, match.index) });
    last = match.index + whole.length;

    if (href) {
      segments.push({ type: "link", text: label, href });
      continue;
    }
    const detail = details![key];
    if (!detail) throw new Error(`Unknown detail {${key}} in: ${text}`);
    const value = detail.value.trim();
    if (!value) segments.push({ type: "missing", ask: detail.ask });
    else if (key === ("email" satisfies DetailKey)) segments.push({ type: "link", text: value, href: `mailto:${value}` });
    else segments.push({ type: "text", text: value });
  }
  if (last < text.length) segments.push({ type: "text", text: text.slice(last) });
  return segments;
}

/** The text with its details filled in, or "" while any of them is missing. */
export function completeText(text: string, details: Details = DETAILS): string {
  const segments = parseRichText(text, details);
  if (segments.some((s) => s.type === "missing")) return "";
  return segments.map((s) => (s.type === "missing" ? "" : s.text)).join("");
}

export function hasMissingDetails(texts: string[], details: Details = DETAILS): boolean {
  return texts.some((text) => parseRichText(text, details).some((s) => s.type === "missing"));
}
