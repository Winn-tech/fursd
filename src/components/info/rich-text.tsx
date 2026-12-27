import Link from "next/link";

import type { Block } from "@/lib/info/pages";
import { parseRichText } from "@/lib/info/rich-text";

const linkClass =
  "font-medium text-primary-800 underline decoration-primary-400 underline-offset-4 transition-colors hover:decoration-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

/** Copy with its links, and business details filled in or highlighted as missing. */
export function RichText({ children, linksOnly }: { children: string; linksOnly?: boolean }) {
  return parseRichText(children, linksOnly ? null : undefined).map((segment, i) => {
    if (segment.type === "text") return segment.text;
    if (segment.type === "missing") {
      return (
        <mark key={i} className="rounded bg-[#fbecc8] px-1.5 py-0.5 text-[0.92em] text-typography">
          [{segment.ask}]
        </mark>
      );
    }
    return segment.href.startsWith("/") ? (
      <Link key={i} href={segment.href} className={linkClass}>
        {segment.text}
      </Link>
    ) : (
      <a key={i} href={segment.href} className={linkClass}>
        {segment.text}
      </a>
    );
  });
}

export function RichBlocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) =>
    typeof block === "string" ? (
      <p key={i}>
        <RichText>{block}</RichText>
      </p>
    ) : (
      <ul key={i} className="list-disc space-y-2 pl-5 marker:text-primary-400">
        {block.map((item) => (
          <li key={item} className="pl-1.5">
            <RichText>{item}</RichText>
          </li>
        ))}
      </ul>
    ),
  );
}
