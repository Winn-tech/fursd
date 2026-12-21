import { Leaf } from "lucide-react";
import type { CSSProperties } from "react";

import { getProducts } from "@/lib/shopify/client";

/** Used when the catalogue has too few notes to fill the rows. */
const FALLBACK_NOTES = ["Cedarwood", "Lavender", "Fresh Linen", "Vanilla", "Amber", "Rose", "Bergamot", "White Musk"];

/**
 * An interlude between the contents and the chapters: the catalogue's scent
 * notes set in giant type, drifting in two directions around a pull quote.
 */
export async function ScentWords() {
  const products = await getProducts();
  const fromCatalogue = [...new Set(products.flatMap((p) => p.fragrance.notes))];
  const notes = fromCatalogue.length >= 6 ? fromCatalogue : FALLBACK_NOTES;
  const half = Math.ceil(notes.length / 2);

  return (
    <section aria-labelledby="scent-words-quote" className="luxe-backdrop relative overflow-hidden py-14 text-cream lg:py-20">
      <div aria-hidden="true" className="luxe-grain absolute inset-0" />
      <WordRow words={notes.slice(0, half)} direction="left" />

      <figure className="relative mx-auto my-10 max-w-3xl px-6 text-center lg:my-12">
        <div aria-hidden="true" className="flex items-center justify-center gap-4 text-accent-400">
          <span className="h-px w-12 bg-current opacity-60" />
          <Leaf className="size-6" strokeWidth={1.4} />
          <span className="h-px w-12 bg-current opacity-60" />
        </div>
        <blockquote id="scent-words-quote" className="mt-6 text-2xl font-extralight leading-[1.25] tracking-[-0.02em] sm:text-4xl">
          Scent is the quietest way to make a room feel{" "}
          <span className="font-normal italic text-accent-300">like home.</span>
        </blockquote>
        <figcaption className="mt-6 text-xs font-semibold uppercase tracking-[0.32em] text-accent-300">
          The FURSD studio
        </figcaption>
      </figure>

      <WordRow words={notes.slice(half)} direction="right" />
    </section>
  );
}

function WordRow({ words, direction }: { words: string[]; direction: "left" | "right" }) {
  // Twice over, so the drift can loop without a gap.
  const loop = [...words, ...words];

  return (
    <div aria-hidden="true" className="relative flex overflow-hidden whitespace-nowrap">
      <div className={`flex shrink-0 items-center ${direction === "left" ? "drift-left" : "drift-right"}`}>
        {loop.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className={`flex items-center text-[clamp(2.25rem,6vw,5rem)] leading-[1.1] tracking-[-0.04em] ${
              i % 2 === 0 ? "text-outline font-semibold" : "font-extralight italic text-accent-300/90"
            }`}
            style={{ "--outline": "rgb(233 221 201 / 0.55)" } as CSSProperties}
          >
            {word}
            <span className="mx-[0.35em] inline-block size-[0.12em] rounded-full bg-accent-400 align-middle" />
          </span>
        ))}
      </div>
    </div>
  );
}
