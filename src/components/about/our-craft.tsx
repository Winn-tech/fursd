import { Sachet } from "@/components/product/sachet";

/** The parts of a bag, with where each sits on the drawing (percent of its box). */
const PARTS = [
  {
    title: "Hanging cord",
    text: "Long enough to loop over a rail, a hook or the rear-view mirror.",
    at: { left: "50%", top: "13%" },
  },
  {
    title: "Gathered top",
    text: "Closed snugly, so the fragrance comes through and nothing spills.",
    at: { left: "64%", top: "33%" },
  },
  {
    title: "Bronze ribbon",
    text: "Our signature tie, in the colour that runs through everything we make.",
    at: { left: "72%", top: "47%" },
  },
  {
    title: "Breathable pouch",
    text: "A soft, airy weave that lets the scent travel into the space around it.",
    at: { left: "83%", top: "62%" },
  },
  {
    title: "Sewn label",
    text: "Every bag carries the FURSD name, so you always know it's ours.",
    at: { left: "66%", top: "73%" },
  },
  {
    title: "Stitched hem",
    text: "Finished neatly, so it looks as good on a dresser as it does in a drawer.",
    at: { left: "72%", top: "90%" },
  },
];

const num = (i: number) => String(i + 1).padStart(2, "0");

/** How a bag is put together: a labelled drawing with each part explained. */
export function OurCraft() {
  return (
    <section id="craft" aria-labelledby="craft-heading" className="relative scroll-mt-28 bg-primary-100 py-20 lg:py-28">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Our craft
          </p>
          <h2
            id="craft-heading"
            className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            Every part of the bag <span className="font-semibold">has a job</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-typography/75 sm:text-base">
            Small things, made with care. Here is how a FURSD bag comes together, from the cord it hangs by to
            the stitch that finishes it.
          </p>
        </div>

        <div className="mt-12 grid items-center gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-16">
          {/* The drawing, with a numbered marker on each part */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[240/400] w-full max-w-[17rem]">
              <div aria-hidden="true" className="absolute inset-x-[-16%] bottom-[-4%] sm:inset-x-[-30%] top-[18%] rounded-t-full rounded-b-[2rem] bg-white/40" />
              <div className="relative">
                <Sachet className="h-auto w-full drop-shadow-[0_28px_30px_rgb(48_37_28/0.22)]" />
              </div>
              {PARTS.map((part, i) => (
                <span
                  key={part.title}
                  aria-hidden="true"
                  className="absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary-700 text-[10px] font-semibold tabular-nums text-cream shadow-md ring-4 ring-primary-100"
                  style={part.at}
                >
                  {num(i)}
                </span>
              ))}
            </div>
          </div>

          <ol className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:col-span-7">
            {PARTS.map((part, i) => (
              <li key={part.title} className="border-t border-primary-700/20 pt-4">
                <p className="text-xs font-semibold tabular-nums tracking-[0.2em] text-primary-700" aria-hidden="true">
                  {num(i)}
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-typography">{part.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-typography/70">{part.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
