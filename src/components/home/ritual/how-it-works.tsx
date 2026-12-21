import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { StepArt } from "./step-art";
import { RITUAL_STEPS } from "./steps";

/**
 * How a fragrance bag is used: four editorial cards, each with a small
 * illustrated scene of the step.
 */
export function HowItWorks() {
  return (
    <section aria-labelledby="ritual-heading" className="relative bg-primary-100 py-20 lg:py-28">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />

      {/* Kept to about 72% of the screen width on desktop. */}
      <div className="relative mx-auto max-w-7xl px-6 lg:max-w-[72vw] lg:px-0">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-12 xl:col-span-7">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              How it works
            </p>
            <h2
              id="ritual-heading"
              className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              Four quiet steps to a <span className="font-semibold">fresher home</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-typography/75 sm:text-base lg:col-span-12 xl:col-span-5 xl:justify-self-end">
            No flame, no plug, no spray. Just natural fragrance that works quietly wherever you put it.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 xl:grid-cols-4">
          {RITUAL_STEPS.map((step, i) => (
            <li
              key={step.id}
              className="group flex flex-col rounded-[1.9rem] bg-cream p-3 shadow-[0_24px_50px_-40px_rgb(48_37_28/0.5)] transition duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_34px_60px_-38px_rgb(48_37_28/0.55)]"
            >
              <StepArt step={step.id} />
              <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
                <div className="flex items-baseline justify-between gap-3 border-b border-primary-200 pb-3">
                  <h3 className="text-lg font-semibold tracking-[-0.01em] text-typography">{step.title}</h3>
                  <span
                    aria-hidden="true"
                    className="text-3xl font-extralight tabular-nums tracking-[-0.04em] text-primary-400"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-typography/70">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 lg:mt-14">
          <Link
            href="/shop"
            className="group inline-flex items-center gap-3 rounded-full bg-typography py-3 pl-6 pr-5 text-sm font-semibold text-cream transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700"
          >
            Find your scent
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/journal#home-fragrance-guides"
            className="text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700"
          >
            Read the placement guides
          </Link>
        </div>
      </div>
    </section>
  );
}
