import { Droplets, Flame, Sun, Wind, type LucideIcon } from "lucide-react";

import { STORE_FACTS } from "@/lib/chat/store-info";

const TIPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Sun, title: "Keep it out of the sun", text: "Direct sunlight and heat make fragrance fade faster." },
  { icon: Droplets, title: "Keep it dry", text: "Away from steam and damp, so the bag stays fresh and clean." },
  { icon: Wind, title: "Let the scent gather", text: "Closed drawers and wardrobes hold scent; open rooms spread it." },
  { icon: Flame, title: "Away from flame", text: "Keep bags away from candles, fires and heaters." },
];

/**
 * "Making scent last": general care that holds for any fragrance bag, plus
 * FURSD's own longevity and care facts once they're filled in (the same facts
 * the scent assistant uses, in src/lib/chat/store-info.ts).
 */
export function ScentCare() {
  const facts = [
    { question: "How long does a bag last?", answer: STORE_FACTS.longevity.trim() },
    { question: "How do I refresh it?", answer: STORE_FACTS.care.trim() },
  ].filter((fact) => fact.answer);

  return (
    <section id="care" aria-labelledby="care-heading" className="scroll-mt-28 bg-white py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-4">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Care
          </p>
          <h2
            id="care-heading"
            className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            Making scent <span className="font-semibold">last</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-typography/75">
            A few small habits keep every bag smelling its best for longer.
          </p>
        </div>

        <div className="lg:col-span-8">
          <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {TIPS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 border-t border-primary-700/15 pt-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-700">
                  <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-typography">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-typography/70">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          {facts.length > 0 && (
            <dl className="mt-10 grid gap-4 rounded-[1.75rem] bg-primary-50 p-6 sm:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.question}>
                  <dt className="text-sm font-semibold text-typography">{fact.question}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-typography/75">{fact.answer}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
