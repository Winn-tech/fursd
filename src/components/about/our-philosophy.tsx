import Image from "next/image";

import { Sachet } from "@/components/product/sachet";

/**
 * The photo beside the philosophy. Until the real one is supplied, an
 * illustrated bag stands in. To use a photo, put it in /public (for example
 * public/images/about/philosophy.jpg) and set it here:
 *   { src: "/images/about/philosophy.jpg", alt: "FURSD fragrance bags in their kraft pouches" }
 */
const PHILOSOPHY_PHOTO: { src: string; alt: string } | null = null;

const DETAILS = [
  "Filled with premium fragrance beads",
  "A scent released slowly, over time",
  "Made for the spaces you use every day",
];

/** "Our philosophy": a photo of the bags beside what FURSD believes. */
export function OurPhilosophy() {
  return (
    <section aria-labelledby="philosophy-heading" className="relative overflow-hidden bg-cream py-20 lg:py-28">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-10">
        <div className="relative lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-gradient-to-b from-primary-100 to-primary-200 shadow-[0_30px_60px_-30px_rgb(48_37_28/0.35)]">
            {PHILOSOPHY_PHOTO ? (
              <Image
                src={PHILOSOPHY_PHOTO.src}
                alt={PHILOSOPHY_PHOTO.alt}
                fill
                sizes="(min-width: 1024px) 26rem, 90vw"
                className="object-cover"
              />
            ) : (
              <div aria-hidden="true" className="absolute inset-0">
                <div className="linen-texture absolute inset-0" />
                <div className="absolute inset-x-[14%] bottom-0 top-[16%] rounded-t-full bg-white/40" />
                <div className="absolute bottom-[9%] left-1/2 h-[3%] w-[40%] -translate-x-1/2 rounded-[50%] bg-primary-950/15 blur-sm" />
                <div className="absolute left-1/2 top-0 w-[56%] -translate-x-1/2">
                  <div className="sachet-sway">
                    <Sachet className="h-auto w-full drop-shadow-[0_18px_22px_rgb(48_37_28/0.18)]" />
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* A small note pinned to the corner of the photo. */}
          <p className="absolute -bottom-5 right-4 rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary-700 shadow-lg sm:-right-6">
            Made with care
          </p>
        </div>

        <div className="lg:col-span-7 lg:pl-4">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Our philosophy
          </p>
          <h2
            id="philosophy-heading"
            className="mt-5 text-3xl font-light leading-[1.12] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            The spaces you return to <span className="font-semibold">deserve a beautiful scent</span>
          </h2>

          <div className="mt-7 max-w-xl space-y-5 text-base leading-relaxed text-typography/80">
            <p>
              We believe fragrance can change how a space feels. A closet, a drawer, a dresser, a bedroom, an
              entryway or a car can feel more cared for with one simple detail: a scent you notice the moment
              you open the door.
            </p>
            <p>
              Every FURSD bag is filled with premium fragrance beads, made to release an elegant scent slowly,
              over time. Nothing to light, nothing to plug in. Just something simple and refined, made for
              beautiful everyday living.
            </p>
          </div>

          <ul className="mt-9 grid gap-3 border-t border-primary-700/15 pt-7 sm:grid-cols-3 sm:gap-5">
            {DETAILS.map((detail, i) => (
              <li key={detail} className="flex gap-3 text-sm leading-snug text-typography/80">
                <span className="text-xs font-semibold tabular-nums text-primary-600">0{i + 1}</span>
                {detail}
              </li>
            ))}
          </ul>

          <p className="mt-9 text-lg font-light italic tracking-[-0.01em] text-primary-800">
            Thoughtfully crafted for <span className="font-semibold not-italic">beautiful spaces.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
