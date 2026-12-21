import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { RotatingSeal } from "@/components/brand/rotating-seal";

/** Closing invitation: shop, or read the Journal. */
export function AboutClosing() {
  return (
    <section aria-labelledby="about-closing-heading" className="bg-cream px-4 pb-16 pt-4 sm:px-6 lg:pb-24">
      <div className="luxe-backdrop relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] px-6 py-14 text-center text-cream sm:px-12 lg:py-20">
        <div aria-hidden="true" className="luxe-grain absolute inset-0 -z-10" />
        <RotatingSeal text="Naturally scented • Beautiful spaces • " className="mx-auto w-20 sm:w-24" />
        <h2
          id="about-closing-heading"
          className="mx-auto mt-8 max-w-xl text-3xl font-light leading-[1.1] tracking-[-0.03em] sm:text-4xl"
        >
          Find the scent for <span className="font-semibold text-accent-200">your space</span>
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cream/70 sm:text-base">
          Start with the room you open most, and let the freshness follow you through the home.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <Link
            href="/shop"
            className="group inline-flex items-center gap-3 rounded-full bg-accent-400 py-3 pl-6 pr-5 text-sm font-semibold text-primary-950 transition-colors hover:bg-accent-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-300"
          >
            Shop fragrance bags
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/journal"
            className="text-sm font-semibold text-cream/80 underline decoration-accent-400/50 underline-offset-[6px] transition-colors hover:text-cream hover:decoration-accent-300"
          >
            Read the Journal
          </Link>
        </div>
      </div>
    </section>
  );
}
