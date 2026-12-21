import { Leaf } from "lucide-react";

const PRINCIPLES = [
  { title: "Naturally scented", text: "Fragrance that feels soft and clean, never sharp or synthetic." },
  { title: "Made for real spaces", text: "Sized and scented for closets, drawers, dressers and cars." },
  { title: "Quiet by design", text: "No flame, no plug, no spray. Nothing to switch on or refill." },
  { title: "Considered details", text: "A ribbon, a sewn label, a calm palette. Beautiful wherever it lives." },
];

/** Why FURSD exists, and the principles behind every bag. */
export function OurStory() {
  return (
    <section id="story" aria-labelledby="story-heading" className="scroll-mt-28 bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              Our story
            </p>
            <h2
              id="story-heading"
              className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              Scent should be felt, <span className="font-semibold">not announced</span>
            </h2>
          </div>

          <div className="space-y-5 text-base leading-relaxed text-typography/80 lg:col-span-7">
            <p>
              Most home fragrance asks for attention: a flame to watch, a plug to find, a spray that fades by
              lunch. We wanted something quieter, something that works in the places you open every day and
              fills them with a soft, lasting freshness.
            </p>
            <p>
              So we made fragrance bags. Each one is naturally scented and made to hang among your clothes,
              rest in a drawer, sit on a dresser or travel with you in the car, so the scent is there to meet
              you when you need it.
            </p>
            <p>
              Everything about FURSD follows that idea: fewer, better scents; materials that feel good in the
              hand; and a look calm enough to belong in a beautiful space.
            </p>

            <figure className="!mt-10 border-l-2 border-primary-700 pl-6">
              <blockquote>
                <p className="text-xl font-light leading-snug tracking-[-0.01em] text-typography sm:text-2xl">
                  Luxury, to us, is a drawer that smells like clean linen the moment you open it.
                </p>
              </blockquote>
              <figcaption className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-700">
                The FURSD studio
              </figcaption>
            </figure>
          </div>
        </div>

        <ul className="mt-16 grid gap-px overflow-hidden rounded-[1.75rem] border border-primary-200 bg-primary-200 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="bg-cream p-6 lg:p-7">
              <Leaf aria-hidden="true" className="size-4 text-primary-600" strokeWidth={1.6} />
              <h3 className="mt-4 text-base font-semibold text-typography">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-typography/70">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
