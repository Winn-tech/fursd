import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

import { RichText } from "@/components/info/rich-text";
import { getQuestions } from "@/lib/faq/get-questions";
import { paragraphs, type FaqPlace } from "@/lib/faq/schema";

/** Questions the admin has chosen for this page. Hidden when there are none. */
export async function FaqSection({ place }: { place: FaqPlace }) {
  const questions = await getQuestions(place);
  if (questions.length === 0) return null;

  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 bg-cream py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2
              id="faq-heading"
              className="text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              Good to know <span className="font-semibold">before you choose</span>
            </h2>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-typography/75">
              Can’t see your question? Write to us and we’ll help.
            </p>
            <Link
              href="/contact"
              className="group mt-6 inline-flex items-center gap-2.5 text-sm font-semibold text-primary-800 underline decoration-primary-400 underline-offset-[6px] transition-colors hover:decoration-primary-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700"
            >
              Contact us
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <div className="border-t border-primary-300/80 lg:col-span-8">
          {questions.map(({ id, question, answer }) => (
            <details key={id} className="group border-b border-primary-300/80">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-medium text-typography transition-colors hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 sm:text-lg [&::-webkit-details-marker]:hidden">
                <h3>{question}</h3>
                <Plus
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-5 shrink-0 text-primary-700 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <div className="max-w-[42rem] space-y-3 pb-6 pr-10 text-base leading-[1.75] text-typography/85">
                {paragraphs(answer).map((text, i) => (
                  <p key={i}>
                    <RichText linksOnly>{text}</RichText>
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
