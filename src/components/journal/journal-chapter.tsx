import type { CSSProperties } from "react";

import type { Chapter } from "@/lib/journal/edition";

import { StoryTile } from "./story-tile";

type Props = {
  chapter: Chapter;
  /** Position of the chapter, to vary cover shapes between chapters. */
  index: number;
  /** Story number of this chapter's first story, for the running "Nº". */
  firstNumber: number;
};

/**
 * One chapter: an oversized numeral and title that stay in view while its
 * stories scroll past in a staggered two-column layout.
 */
export function JournalChapter({ chapter, index, firstNumber }: Props) {
  const headingId = `${chapter.id}-heading`;
  const count = chapter.articles.length;

  return (
    <section
      id={chapter.id}
      aria-labelledby={headingId}
      className="scroll-mt-28 border-t border-primary-300/70 py-14 lg:py-20"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
        <header className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
          <p
            aria-hidden="true"
            className="text-outline text-[clamp(3.75rem,7vw,6rem)] font-light leading-[0.85] tracking-[-0.05em]"
            style={{ "--outline": "#977650" } as CSSProperties}
          >
            {String(index + 1).padStart(2, "0")}
          </p>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-primary-700">
            Chapter {chapter.numeral}
          </p>
          <h2 id={headingId} className="mt-2 text-2xl font-light leading-tight tracking-[-0.02em] text-typography sm:text-3xl">
            {chapter.title}
          </h2>
          {chapter.description && (
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-typography/75">{chapter.description}</p>
          )}
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-600">
            {count} {count === 1 ? "story" : "stories"}
          </p>
        </header>

        <ul
          className={`grid gap-x-8 gap-y-12 lg:col-span-8 lg:max-w-2xl ${
            count > 1 ? "sm:grid-cols-2 sm:[&>li:nth-child(even)]:mt-20" : "max-w-md"
          }`}
        >
          {chapter.articles.map((article, i) => (
            <li key={article.handle}>
              <StoryTile article={article} number={firstNumber + i} shape={index + i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
