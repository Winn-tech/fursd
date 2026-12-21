import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";

import { RotatingSeal } from "@/components/brand/rotating-seal";
import { Sachet } from "@/components/product/sachet";
import { seasonLabel } from "@/lib/journal/edition";
import type { Article } from "@/lib/journal/schema";

import { formatStoryDate, storyHref } from "./format";
import { StoryArt } from "./story-art";

const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

type Props = {
  cover: Article;
  storyCount: number;
  chapterCount: number;
};

/**
 * The Journal's opening band, kept compact (well under two-thirds of the
 * screen): an edition line, the title, and the cover story beside it.
 */
export function JournalMasthead({ cover, storyCount, chapterCount }: Props) {
  const edition = seasonLabel(cover.publishedAt);
  const href = storyHref(cover.handle);

  return (
    <section aria-labelledby="journal-title" className="relative isolate overflow-hidden bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute -left-40 -top-24 -z-10 size-[26rem] rounded-full bg-primary-200/60 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 pb-10 pt-6 lg:px-10 lg:pb-14 lg:pt-8">
        {/* A bag hanging from the edition line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-10 top-[3.7rem] w-10 sm:w-12 lg:left-[37%] lg:right-auto lg:top-[4.2rem]"
        >
          <div className="sachet-sway">
            <Sachet className="h-auto w-full drop-shadow-[0_8px_10px_rgb(48_37_28/0.18)]" />
          </div>
        </div>

        {/* Edition line */}
        <div
          className="hero-rise flex items-center justify-between gap-6 border-y border-primary-300/70 py-2.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-primary-700"
          style={delay(0)}
        >
          <span>
            {edition}
            <span className="hidden sm:inline"> edition</span>
          </span>
          <span className="hidden md:inline">Notes on scent, space &amp; slow living</span>
          <span>
            {storyCount} {storyCount === 1 ? "story" : "stories"}
            <span className="hidden sm:inline">
              {" "}
              · {chapterCount} {chapterCount === 1 ? "chapter" : "chapters"}
            </span>
          </span>
        </div>

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Title */}
          <div className="relative lg:col-span-5">
            <h1 id="journal-title" className="hero-rise text-typography" style={delay(80)}>
              <span className="block text-base font-normal italic text-primary-700 sm:text-lg">The FURSD</span>{" "}
              <span className="-ml-[0.04em] block text-[clamp(3.25rem,7vw,5.5rem)] font-extralight leading-[0.9] tracking-[-0.05em]">
                Journal
              </span>
            </h1>
            <p className="hero-rise mt-4 hidden max-w-sm text-sm leading-relaxed text-typography/75 sm:block" style={delay(140)}>
              Guides, rituals and notes from the studio on bringing lasting freshness to every space.
            </p>
          </div>

          {/* Cover story */}
          <article
            className="hero-rise group relative flex items-center gap-5 rounded-[2rem] border border-primary-200 bg-white/60 p-4 backdrop-blur-sm sm:gap-7 sm:p-5 lg:col-span-7"
            style={delay(200)}
          >
            <div className="relative w-28 shrink-0 sm:w-40 lg:w-44">
              <StoryArt
                article={cover}
                index={0}
                priority
                sizes="11rem"
                className="aspect-[4/5] rounded-t-full"
              />
              <RotatingSeal
                text="COVER STORY • THE FURSD JOURNAL • "
                className="absolute -bottom-3 -right-3 w-12 sm:w-14"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary-700">
                Cover story
                {cover.category && <span className="hidden sm:inline"> · {cover.category.title}</span>}
              </p>
              <h2 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.02em] text-typography sm:text-xl lg:text-2xl">
                <Link
                  href={href}
                  className="outline-none after:absolute after:inset-0 after:rounded-[2rem] focus-visible:after:ring-2 focus-visible:after:ring-primary-700 focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-cream"
                >
                  {cover.title}
                </Link>
              </h2>
              <p className="mt-2 hidden text-sm leading-relaxed text-typography/75 sm:line-clamp-2">
                {cover.excerpt}
              </p>
              <p className="mt-2 text-xs text-typography/65">
                <time dateTime={cover.publishedAt}>{formatStoryDate(cover.publishedAt)}</time> ·{" "}
                {cover.readMinutes} min read
              </p>
              <span
                aria-hidden="true"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700"
              >
                Read the cover story
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
