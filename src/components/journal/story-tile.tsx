import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Article } from "@/lib/journal/schema";

import { formatStoryDate, storyHref } from "./format";
import { StoryArt } from "./story-art";

/** Cover shapes, rotated through so a chapter never repeats one in a row. */
const SHAPES = [
  "aspect-[4/5] rounded-t-full",
  "aspect-[4/5] rounded-[2rem] rounded-tr-[9rem]",
  "aspect-square rounded-[2rem]",
] as const;

type Props = {
  article: Article;
  /** Running story number across the edition, e.g. 3 for "Nº 03". */
  number: number;
  shape: number;
};

/** One story within a chapter. The whole tile links to the story. */
export function StoryTile({ article, number, shape }: Props) {
  return (
    <article className="group relative">
      <StoryArt
        article={article}
        index={number}
        sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 90vw"
        className={SHAPES[shape % SHAPES.length]}
      />
      <p className="mt-4 flex items-center gap-3 text-xs text-typography/70">
        <span className="font-semibold tabular-nums tracking-[0.2em] text-primary-600">
          Nº {String(number).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="h-px w-6 bg-primary-300" />
        <time dateTime={article.publishedAt}>{formatStoryDate(article.publishedAt)}</time>
        <span aria-hidden="true">·</span>
        <span>{article.readMinutes} min read</span>
      </p>
      <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-typography">
        <Link
          href={storyHref(article.handle)}
          className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat outline-none transition-[background-size] duration-500 group-hover:bg-[length:100%_1px] after:absolute after:inset-0 after:rounded-[2rem] focus-visible:after:ring-2 focus-visible:after:ring-primary-700 focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-cream"
        >
          {article.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-typography/75">{article.excerpt}</p>
      <p aria-hidden="true" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700">
        Read story
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </p>
    </article>
  );
}
