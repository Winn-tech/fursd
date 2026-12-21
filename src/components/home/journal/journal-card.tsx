import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { formatStoryDate, storyHref } from "@/components/journal/format";
import { JournalCover } from "@/components/journal/journal-cover";
import type { Article } from "@/lib/journal/schema";

type Props = {
  article: Article;
  index: number;
  /** The lead story: large cover with the excerpt. Others sit side by side. */
  featured?: boolean;
};

/** One Journal story. The whole card links to the story. */
export function JournalCard({ article, index, featured = false }: Props) {
  const href = storyHref(article.handle);

  return (
    <article className={`group relative flex gap-5 ${featured ? "flex-col" : "flex-row items-center"}`}>
      <div
        className={`relative shrink-0 overflow-hidden ${
          featured
            ? "aspect-[4/3] w-full rounded-[1.75rem] lg:aspect-[16/11]"
            : "aspect-square w-[36%] rounded-[1.25rem] sm:w-[42%] sm:rounded-[1.75rem]"
        }`}
      >
        {article.image ? (
          <Image
            src={article.image.url}
            alt={article.image.altText ?? ""}
            fill
            sizes={featured ? "(min-width: 1024px) 42rem, 100vw" : "(min-width: 640px) 16rem, 36vw"}
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 transition duration-700 ease-out group-hover:scale-[1.04]">
            <JournalCover index={index} label={featured ? (article.category?.title ?? null) : null} />
          </div>
        )}
        {featured && (
          <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-800">
            Latest story
          </span>
        )}
      </div>

      <div className="min-w-0">
        {article.category && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-600">
            {article.category.title}
          </p>
        )}
        <h3
          className={`mt-2 font-semibold leading-snug tracking-[-0.015em] text-typography ${
            featured ? "text-2xl sm:text-3xl" : "text-base sm:text-xl"
          }`}
        >
          <Link
            href={href}
            className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat outline-none transition-[background-size] duration-500 group-hover:bg-[length:100%_1px] after:absolute after:inset-0 after:rounded-[1.75rem] focus-visible:after:ring-2 focus-visible:after:ring-primary-700 focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-cream"
          >
            {article.title}
          </Link>
        </h3>
        {featured && (
          <p className="mt-3 max-w-xl text-base leading-relaxed text-typography/75">{article.excerpt}</p>
        )}
        <p className="mt-3 text-xs text-typography/70">
          <time dateTime={article.publishedAt}>{formatStoryDate(article.publishedAt)}</time>
          <span aria-hidden="true"> · </span>
          {article.readMinutes} min read
        </p>
        <p
          aria-hidden="true"
          className="mt-3 hidden items-center gap-1.5 text-sm font-semibold text-primary-700 sm:inline-flex"
        >
          Read story
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </p>
      </div>
    </article>
  );
}
