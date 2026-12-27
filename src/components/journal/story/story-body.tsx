import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import type { StoryElement, StoryNode } from "@/lib/journal/story";

const BODY_SIZES = "(min-width: 768px) 42rem, 90vw";
/** Openings shorter than this look odd with a drop cap. */
const DROP_CAP_MIN = 120;

const DROP_CAP =
  "first-letter:float-left first-letter:mr-3 first-letter:mt-1.5 first-letter:text-[4.1rem] first-letter:font-extralight first-letter:leading-[0.78] first-letter:text-primary-700";

/** The story's text. Every element is drawn from the parsed tree in FURSD's own styling. */
export function StoryBody({ nodes }: { nodes: StoryNode[] }) {
  const [first] = nodes;
  const dropCap =
    typeof first === "object" &&
    first.tag === "p" &&
    typeof first.children[0] === "string" &&
    first.children[0].length >= DROP_CAP_MIN;

  return (
    <div className="text-[1.0625rem] leading-[1.8] text-typography/85">
      {nodes.map((node, i) =>
        i === 0 && dropCap ? (
          <p key={i} className={DROP_CAP}>
            {render(first.children)}
          </p>
        ) : (
          <Node key={i} node={node} />
        ),
      )}
    </div>
  );
}

function render(nodes: StoryNode[]): ReactNode {
  return nodes.map((node, i) => <Node key={i} node={node} />);
}

function Node({ node }: { node: StoryNode }) {
  if (typeof node === "string") return node;
  const children = render(node.children);

  switch (node.tag) {
    case "p":
      return <p className="mt-6 first:mt-0">{children}</p>;
    case "h2":
      return (
        <h2
          id={node.id}
          className="mt-14 scroll-mt-28 text-[1.75rem] font-light leading-tight tracking-[-0.03em] text-typography first:mt-0"
        >
          {children}
        </h2>
      );
    case "h3":
      return (
        <h3 id={node.id} className="mt-10 scroll-mt-28 text-lg font-semibold leading-snug text-typography first:mt-0">
          {children}
        </h3>
      );
    case "ul":
      return <ul className="mt-6 list-disc space-y-2.5 pl-5 marker:text-primary-400">{children}</ul>;
    case "ol":
      return (
        <ol className="mt-6 list-decimal space-y-2.5 pl-5 marker:font-semibold marker:text-primary-600">{children}</ol>
      );
    case "li":
      return <li className="pl-2">{children}</li>;
    case "blockquote":
      return (
        <blockquote className="my-12 border-y border-primary-300/80 py-8 text-2xl font-extralight leading-[1.35] tracking-[-0.02em] text-typography sm:text-[1.75rem]">
          {children}
        </blockquote>
      );
    case "figure":
      return <figure className="my-10">{children}</figure>;
    case "figcaption":
      return <figcaption className="mt-3 text-sm leading-relaxed text-typography/70">{children}</figcaption>;
    case "hr":
      return <hr className="mx-auto my-12 w-16 border-primary-400" />;
    case "br":
      return <br />;
    case "strong":
      return <strong className="font-semibold text-typography">{children}</strong>;
    case "em":
      return <em>{children}</em>;
    case "a":
      return <StoryLink href={node.href!}>{children}</StoryLink>;
    case "img":
      return <StoryImage image={node.image!} />;
    case "table":
      return (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-base leading-relaxed">{children}</table>
        </div>
      );
    case "thead":
      return <thead>{children}</thead>;
    case "tbody":
      return <tbody>{children}</tbody>;
    case "tr":
      return <tr className="border-b border-primary-300/70">{children}</tr>;
    case "th":
      return <th className="py-3 pr-6 text-sm font-semibold text-primary-700">{children}</th>;
    case "td":
      return <td className="py-3 pr-6 align-top">{children}</td>;
  }
}

function StoryLink({ href, children }: { href: string; children: ReactNode }) {
  const className =
    "font-medium text-primary-800 underline decoration-primary-400 underline-offset-4 transition-colors hover:decoration-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

function StoryImage({ image }: { image: NonNullable<StoryElement["image"]> }) {
  const className = "my-8 h-auto w-full rounded-[1.5rem]";
  // Only Shopify's CDN is allowed in next.config.ts; other hosts load as they are.
  const optimised = new URL(image.src).hostname === "cdn.shopify.com";

  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width ?? 1200}
      height={image.height ?? 800}
      sizes={BODY_SIZES}
      unoptimized={!optimised}
      className={className}
    />
  );
}
