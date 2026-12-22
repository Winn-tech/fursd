import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { orderStories, toStory } from "@/lib/home/stories";
import { getNewArrivals } from "@/lib/shopify/client";

import { StoryRow } from "./story-row";

/** How many of the newest bags the row shows. */
const NEW_ARRIVALS_COUNT = 8;

/**
 * New arrivals: the newest bags in Shopify, each as a tall card with the
 * product underneath to add to the bag. Hidden when Shopify is unavailable.
 */
export async function NewArrivals() {
  const products = await getNewArrivals(NEW_ARRIVALS_COUNT);
  if (products.length === 0) return null;
  const stories = orderStories(products.map(toStory));

  return (
    <section aria-labelledby="new-arrivals-heading" className="overflow-hidden bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              New arrivals
            </p>
            <h2
              id="new-arrivals-heading"
              className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              Just <span className="font-semibold">arrived</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-typography/75">
              The latest bags in the collection, newest first. Add one straight to your bag.
            </p>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700 lg:self-auto"
          >
            Browse the full shop
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      <StoryRow stories={stories} />
    </section>
  );
}
