import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";

/**
 * The edition's closing page: a letter to the reader on linen paper, with a
 * stamp and postmark, inviting them to write in or suggest a story.
 */
export function JournalColophon({ edition }: { edition: string }) {
  return (
    <section aria-labelledby="colophon-heading" className="relative overflow-hidden bg-primary-200 px-6 py-20 lg:py-24">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-2xl">
        {/* A second sheet peeking out beneath the letter */}
        <div aria-hidden="true" className="absolute inset-0 rotate-[2.5deg] rounded-sm bg-[#efe6d6] shadow-lg" />

        <article className="relative -rotate-1 rounded-sm bg-[#fbf8f2] px-7 py-10 shadow-[0_30px_60px_-25px_rgb(48_37_28/0.45)] sm:px-12 sm:py-12">
          <div aria-hidden="true" className="linen-texture absolute inset-0 rounded-sm" />

          <Postage edition={edition} />

          <div className="relative pt-20 sm:pt-0">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              A note from the studio
            </p>
            <h2
              id="colophon-heading"
              className="mt-6 text-3xl font-extralight italic tracking-[-0.02em] text-typography sm:text-4xl"
            >
              Dear reader,
            </h2>
            <div className="mt-5 max-w-md space-y-3 text-base leading-relaxed text-typography/80">
              <p>
                Thank you for spending a little time with us. Every story in these pages starts with
                the same question: how do you make a space feel cared for?
              </p>
              <p>
                If there&apos;s a room you&apos;d like us to write about, a scent you&apos;re curious
                about, or a ritual of your own to share, we&apos;d love to hear from you.
              </p>
            </div>
            <p className="mt-6 text-base font-light italic text-typography">With warmth,</p>
            <p className="mt-1 text-base font-semibold tracking-[0.2em] text-primary-700">FURSD</p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-dashed border-primary-300 pt-6">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2.5 rounded-full bg-primary-700 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                Write to the studio
                <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/shop"
                className="text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700"
              >
                Shop the collection
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

/** Stamp and postmark in the letter's corner. Decorative. */
function Postage({ edition }: { edition: string }) {
  return (
    <div aria-hidden="true" className="absolute right-5 top-5 sm:right-8 sm:top-8">
      <div className="relative">
        {/* Stamp, with a perforated edge */}
        <div className="rotate-3 bg-[radial-gradient(circle,transparent_3px,#fbf8f2_3.5px)] bg-[length:10px_10px] bg-[position:-5px_-5px] p-[5px]">
          <div className="flex h-20 w-16 flex-col items-center justify-between bg-primary-700 px-2 py-2.5 text-cream sm:h-24 sm:w-20">
            <span className="text-[8px] font-semibold uppercase tracking-[0.25em]">Nº 01</span>
            <Leaf className="size-7 text-accent-300" strokeWidth={1.4} />
            <span className="text-[9px] font-semibold uppercase tracking-[0.3em]">FURSD</span>
          </div>
        </div>
        {/* Postmark */}
        <svg viewBox="0 0 120 120" className="absolute -bottom-16 -left-20 hidden w-32 -rotate-12 text-primary-800/45 sm:block">
          <defs>
            <path id="postmark-circle" d="M60 60 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" />
          </defs>
          <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" strokeWidth="1" />
          <text fill="currentColor" fontSize="9" fontWeight="600" letterSpacing="2">
            <textPath href="#postmark-circle">{`THE FURSD JOURNAL • ${edition.toUpperCase()} •`}</textPath>
          </text>
          <text x="60" y="64" textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="600" letterSpacing="1">
            {edition.split(" ")[1]}
          </text>        </svg>
      </div>
    </div>
  );
}
