import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { chapterHref, formatStoryDate } from "@/components/journal/format";
import { StoryArt } from "@/components/journal/story-art";
import { seasonLabel } from "@/lib/journal/edition";
import type { Story } from "@/lib/journal/story";

const quietLink =
  "transition-colors hover:text-typography focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700";

/** The story's opening: edition line, title, standfirst and cover. */
export function StoryHeader({ story, number }: { story: Story; number: number }) {
  return (
    <header className="relative isolate overflow-hidden bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-6 lg:px-10 lg:pb-16 lg:pt-8">
        <div className="flex items-center justify-between gap-6 border-y border-primary-300/70 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-700">
          <Link href="/journal" className={`${quietLink} inline-flex items-center gap-2 py-1`}>
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            The Journal
          </Link>
          <span>{seasonLabel(story.publishedAt)}</span>
        </div>

        <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 lg:pr-6">
            {story.category && (
              <Link
                href={chapterHref(story.category.handle)}
                className={`${quietLink} text-sm font-semibold text-primary-700 underline decoration-primary-300 underline-offset-[6px]`}
              >
                {story.category.title}
              </Link>
            )}
            <h1 className="mt-5 text-balance text-[clamp(2.25rem,5vw,4rem)] font-extralight leading-[1.04] tracking-[-0.04em] text-typography">
              {story.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-typography/80">{story.excerpt}</p>
            <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-typography/70">
              {story.author && (
                <>
                  <span className="font-semibold text-typography">{story.author}</span>
                  <span aria-hidden="true" className="h-px w-6 bg-primary-300" />
                </>
              )}
              <time dateTime={story.publishedAt}>{formatStoryDate(story.publishedAt)}</time>
              <span aria-hidden="true">·</span>
              <span>{story.readMinutes} min read</span>
            </p>
          </div>

          <StoryArt
            article={story}
            index={number}
            priority
            showLabel
            sizes="(min-width: 1024px) 26rem, 90vw"
            className="mx-auto aspect-[4/5] w-full max-w-64 rounded-t-full sm:max-w-80 lg:col-span-5 lg:max-w-[23rem]"
          />
        </div>
      </div>
    </header>
  );
}
