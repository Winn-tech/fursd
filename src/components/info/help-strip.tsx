import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Closes the help pages with a way to reach a person. */
export function HelpStrip() {
  return (
    <section aria-labelledby="help-heading" className="bg-primary-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between lg:px-10 lg:py-14">
        <div>
          <h2 id="help-heading" className="text-2xl font-light tracking-[-0.03em] text-typography sm:text-3xl">
            Still have a question?
          </h2>
          <p className="mt-2 text-base text-typography/80">Tell us what you need, and we’ll help.</p>
        </div>
        <Link
          href="/contact"
          className="group inline-flex w-fit shrink-0 items-center gap-2.5 rounded-full bg-primary-700 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
        >
          Contact us
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
