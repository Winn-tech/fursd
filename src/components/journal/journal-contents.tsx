import type { Chapter } from "@/lib/journal/edition";

import { ContentsList } from "./contents-list";
import { StoryArt } from "./story-art";

/**
 * "Contents": the edition's chapters as a printed table of contents. Each
 * row jumps to its chapter; with a mouse, a glimpse of the chapter's newest
 * cover follows the cursor.
 */
export function JournalContents({ chapters }: { chapters: Chapter[] }) {
  return (
    <section aria-labelledby="contents-heading" className="bg-white py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:gap-10 lg:px-10">
        <div className="lg:col-span-4">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            In this edition
          </p>
          <h2
            id="contents-heading"
            className="mt-4 text-4xl font-extralight tracking-[-0.04em] text-typography sm:text-5xl"
          >
            Contents
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-typography/75">
            {chapters.length} {chapters.length === 1 ? "chapter" : "chapters"} on scent, space and
            the small rituals that make a home feel cared for.
          </p>
        </div>

        <div className="lg:col-span-8">
          <ContentsList
            rows={chapters.map((chapter, i) => ({
              id: chapter.id,
              numeral: chapter.numeral,
              title: chapter.title,
              count: chapter.articles.length,
              latest: chapter.articles[0].title,
              preview: (
                <StoryArt
                  article={chapter.articles[0]}
                  index={i}
                  sizes="14rem"
                  className="h-full w-full rounded-t-full"
                />
              ),
            }))}
          />
        </div>
      </div>
    </section>
  );
}
