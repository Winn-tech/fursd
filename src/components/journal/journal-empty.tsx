import Link from "next/link";

import { Sachet } from "@/components/product/sachet";

/** Shown before the first story is published, instead of an empty page. */
export function JournalEmpty() {
  return (
    <section aria-labelledby="journal-title" className="relative overflow-hidden bg-cream px-6 py-24 text-center lg:py-32">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto max-w-xl">
        <div aria-hidden="true" className="mx-auto w-24">
          <div className="sachet-sway">
            <Sachet className="h-auto w-full" />
          </div>
        </div>
        <h1 id="journal-title" className="mt-8 text-5xl font-extralight tracking-[-0.04em] text-typography sm:text-6xl">
          The Journal
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-typography/75">
          Our first stories are on their way: guides, rituals and notes from the studio on bringing
          lasting freshness home.
        </p>
        <Link
          href="/shop"
          className="mt-9 inline-flex rounded-full bg-primary-700 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-primary-900"
        >
          Shop the collection
        </Link>
      </div>
    </section>
  );
}
