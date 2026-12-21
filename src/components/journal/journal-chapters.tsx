import type { ReactNode } from "react";

import type { Chapter } from "@/lib/journal/edition";

import { JournalChapter } from "./journal-chapter";

/** Chapters after which the interlude (the advert) runs, like a mid-issue ad page. */
const INTERLUDE_AFTER = 2;

type Props = {
  chapters: Chapter[];
  /** Set between chapters, e.g. an advertisement. */
  interlude?: ReactNode;
};

/** Every chapter of the edition, in order, with stories numbered throughout. */
export function JournalChapters({ chapters, interlude }: Props) {
  // Running story numbers: chapter II continues where chapter I ends.
  const firstNumbers = chapters.reduce<number[]>(
    (starts, chapter, i) => [...starts, i === 0 ? 1 : starts[i - 1] + chapters[i - 1].articles.length],
    [],
  );
  const split = interlude ? Math.min(INTERLUDE_AFTER, chapters.length) : chapters.length;

  const run = (from: number, to: number) => (
    <div className="relative bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-6 pb-8 pt-4 lg:px-10">
        {chapters.slice(from, to).map((chapter, i) => (
          <JournalChapter
            key={chapter.id}
            chapter={chapter}
            index={from + i}
            firstNumber={firstNumbers[from + i]}
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      {run(0, split)}
      {interlude}
      {split < chapters.length && run(split, chapters.length)}
    </>
  );
}
