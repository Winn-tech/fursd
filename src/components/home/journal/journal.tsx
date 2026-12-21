import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getLatestArticles } from "@/lib/journal/get-articles";

import { JournalCard } from "./journal-card";

/**
 * The newest Journal stories: one lead story beside two shorter ones.
 * Hidden when the Journal has no stories yet.
 */
export async function Journal() {
  const articles = await getLatestArticles(3);
  if (articles.length === 0) return null;
  const [lead, ...rest] = articles;

  return (
    <section aria-labelledby="journal-heading" className="relative overflow-hidden bg-cream py-20 lg:py-28">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              The Journal
            </p>
            <h2
              id="journal-heading"
              className="mt-5 text-4xl font-light leading-[1.05] tracking-[-0.03em] text-typography sm:text-5xl"
            >
              Stories for{" "}
              <span className="font-normal italic text-primary-700">beautiful</span>{" "}
              <span className="font-semibold">spaces</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-typography/75">
              Guides, rituals and notes from the studio on bringing lasting freshness home.
            </p>
          </div>
          <Link
            href="/journal"
            className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700 lg:self-auto"
          >
            Read the Journal
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <JournalCard article={lead} index={0} featured />
          </div>
          {rest.length > 0 && (
            <ul className="flex flex-col gap-8 lg:col-span-5 lg:justify-center lg:divide-y lg:divide-primary-200 lg:[&>li+li]:pt-8">
              {rest.map((article, i) => (
                <li key={article.handle}>
                  <JournalCard article={article} index={i + 1} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
