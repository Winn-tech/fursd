import { Leaf } from "lucide-react";

import { RotatingSeal } from "@/components/brand/rotating-seal";
import { NewsletterForm } from "@/components/newsletter/newsletter-form";

const PERKS = ["New scents before anyone else", "Seasonal guides for every room", "Quiet notes from the studio"];

/**
 * Newsletter sign-up, set like the open flap of an envelope. Uses the same
 * form (and server action) as the footer and the pop-up.
 */
export function Newsletter() {
  return (
    <section aria-labelledby="newsletter-heading" className="relative isolate overflow-hidden bg-sand py-20 lg:py-28">
      {/* Envelope flap: two hairlines meeting below the top edge. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 200"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 -z-10 h-40 w-full text-primary-700/20 lg:h-56"
      >
        <path d="M0 0 L500 196 L1000 0" fill="#f1e7d7" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />

      <div className="mx-auto max-w-5xl px-6 lg:px-10">
        <div className="relative rounded-[2rem] border border-primary-700/20 bg-cream/80 px-6 pb-10 pt-14 text-center shadow-[0_40px_70px_-50px_rgb(48_37_28/0.5)] backdrop-blur-[2px] sm:px-12 lg:px-20 lg:pb-14 lg:pt-16">
          <RotatingSeal
            text="Letters from FURSD • Letters from FURSD • "
            className="absolute left-1/2 top-0 w-20 -translate-x-1/2 -translate-y-1/2 sm:w-24"
          />

          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">The FURSD letter</p>
          <h2
            id="newsletter-heading"
            className="mx-auto mt-5 max-w-xl text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            Fresh notes, <span className="font-semibold">delivered quietly</span>
          </h2>

          <ul className="mx-auto mt-6 flex max-w-2xl flex-col items-center gap-x-6 gap-y-2 text-sm text-typography/75 sm:flex-row sm:flex-wrap sm:justify-center">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-2">
                <Leaf aria-hidden="true" className="size-3.5 text-primary-600" strokeWidth={1.6} />
                {perk}
              </li>
            ))}
          </ul>

          <div className="mx-auto mt-8 max-w-lg text-left">
            <NewsletterForm tone="light" />
          </div>
          <p className="mt-4 text-[11px] text-typography/55">Unsubscribe anytime.</p>
        </div>
      </div>
    </section>
  );
}
