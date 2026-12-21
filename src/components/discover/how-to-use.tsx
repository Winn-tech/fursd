import Link from "next/link";

import { SpaceScene } from "@/components/home/spaces/space-scenes";
import { PLACEMENTS } from "@/lib/discover/placements";
import { shopHref } from "@/lib/shop/filters";
import { SPACE_LABELS } from "@/lib/shopify/schema";

/** Where each bag does its best work, one space at a time. */
export function HowToUse() {
  return (
    <section id="how-to-use" aria-labelledby="how-to-use-heading" className="scroll-mt-28 bg-primary-100 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            How to use
          </p>
          <h2
            id="how-to-use-heading"
            className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            Where to place <span className="font-semibold">each bag</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-typography/75">
            No flame, no plug, nothing to switch on. Choose the spot, and the bag does the rest. Larger
            spaces may like more than one.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PLACEMENTS.map((placement, i) => (
            <li key={placement.space} className="flex flex-col rounded-[1.75rem] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tabular-nums text-primary-600">0{i + 1}</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-700">
                  {SPACE_LABELS[placement.space]}
                </span>
              </div>
              <SpaceScene space={placement.space} className="mx-auto mt-3 h-28 w-full text-primary-700/75" />
              <h3 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-typography">{placement.where}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-typography/70">{placement.how}</p>
              <Link
                href={shopHref({ space: placement.space, scent: null, sort: "best-selling" })}
                className="mt-auto pt-4 text-sm font-semibold text-primary-700 underline decoration-primary-700/30 underline-offset-4 hover:decoration-primary-700"
              >
                Bags for {SPACE_LABELS[placement.space].toLowerCase()}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
