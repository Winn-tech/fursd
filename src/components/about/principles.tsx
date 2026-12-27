import Image, { type StaticImageData } from "next/image";

import consideredDetails from "@/images/about/considered-details.jpg";
import naturallyScented from "@/images/about/naturally-scented.jpg";
import quietByDesign from "@/images/about/quiet-by-design.jpg";
import realSpaces from "@/images/about/real-spaces.jpg";

type Principle = { title: string; text: string; photo: StaticImageData; alt: string; cloth: string };

/**
 * PLACEHOLDER PHOTOS from Unsplash (free licence). To use FURSD's own, replace
 * the files in src/images/about/ under the same names, then update each `alt`.
 * Any size works; portrait or square, 1000px wide or more, looks best.
 */
const PRINCIPLES: Principle[] = [
  {
    title: "Naturally scented",
    text: "Fragrance that feels soft and clean, never sharp or synthetic.",
    photo: naturallyScented,
    alt: "Stems of dried eucalyptus on pale stone",
    cloth: "bg-primary-100 text-typography",
  },
  {
    title: "Made for real spaces",
    text: "Sized and scented for closets, drawers, dressers and cars.",
    photo: realSpaces,
    alt: "Cream and white clothes hanging on a rail",
    cloth: "bg-primary-300 text-typography",
  },
  {
    title: "Quiet by design",
    text: "No flame, no plug, no spray. Nothing to switch on or refill.",
    photo: quietByDesign,
    alt: "A linen curtain beside a woven basket of soft blankets",
    cloth: "bg-primary-700 text-cream",
  },
  {
    title: "Considered details",
    text: "A ribbon, a sewn label, a calm palette. Beautiful wherever it lives.",
    photo: consideredDetails,
    alt: "A small woven pouch tied at the neck with cord",
    cloth: "bg-primary-950 text-primary-100",
  },
];

/**
 * What every bag has in common, as linen swatches with pinked edges, from pale
 * linen to the darkest bronze. On phones the photo sits beside the words.
 */
export function Principles() {
  return (
    <ul className="mt-16 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-24 lg:grid-cols-4">
      {PRINCIPLES.map(({ title, text, photo, alt, cloth }) => (
        <li key={title} className="flex drop-shadow-[0_14px_16px_rgb(48_37_28/0.16)] lg:even:translate-y-8">
          <div className={`pinked relative flex w-full sm:flex-col ${cloth}`}>
            <span aria-hidden="true" className="linen-texture absolute inset-0" />
            <div className="relative w-2/5 shrink-0 sm:aspect-[5/6] sm:w-full">
              <Image
                src={photo}
                alt={alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 16rem, (min-width: 640px) 48vw, 40vw"
                className="object-cover"
              />
            </div>
            <div className="relative px-5 py-9 sm:px-6 sm:pb-10 sm:pt-6">
              <h3 className="text-lg font-semibold leading-snug tracking-[-0.02em]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed opacity-85 sm:text-base">{text}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
