import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { StoryTile } from "@/components/journal/story-tile";
import type { NumberedArticle } from "@/lib/journal/edition";

/** What to read next. Hidden when this is the only story. */
export function RelatedStories({ stories }: { stories: NumberedArticle[] }) {
  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="related-stories-heading" className="bg-cream py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h2
            id="related-stories-heading"
            className="text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            Keep <span className="font-semibold">reading</span>
          </h2>
          <Link
            href="/journal"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700"
          >
            All stories
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {stories.map(({ article, number }) => (
            <li key={article.handle} className="max-sm:mx-auto max-sm:max-w-sm">
              <StoryTile article={article} number={number} shape={0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
