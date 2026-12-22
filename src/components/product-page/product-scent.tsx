import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { scentTone } from "@/components/product/scent-tones";
import { FAMILY_CHARACTER } from "@/lib/discover/families";
import type { Product } from "@/lib/shopify/schema";

/** The scent itself: its family's character and the notes, as a quiet panel. */
export function ProductScent({ product }: { product: Product }) {
  const { scentFamily, notes, longevity } = product.fragrance;
  if (!scentFamily && notes.length === 0) return null;
  const character = scentFamily ? FAMILY_CHARACTER[scentFamily] : null;
  const tone = scentTone(scentFamily);

  return (
    <section aria-labelledby="scent-heading" className="bg-white pb-20 lg:pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div
          className="relative overflow-hidden rounded-[2rem] px-6 py-12 sm:px-12 lg:px-16 lg:py-16"
          style={{ background: `linear-gradient(135deg, ${tone.from}, ${tone.to})` }}
        >
          <div aria-hidden="true" className="linen-texture absolute inset-0 opacity-60" />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
                <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
                The scent
              </p>
              <h2 id="scent-heading" className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl">
                {character ? (
                  <>
                    {character.mood.split(" and ")[0]} and{" "}
                    <span className="font-semibold">{character.mood.split(" and ")[1]?.toLowerCase()}</span>
                  </>
                ) : (
                  <>
                    What it <span className="font-semibold">smells like</span>
                  </>
                )}
              </h2>
              {character && <p className="mt-4 max-w-md text-base leading-relaxed text-typography/80">{character.text}</p>}
              {scentFamily && (
                <Link
                  href={`/discover#family-${scentFamily.toLowerCase()}`}
                  className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-typography underline decoration-primary-700/30 underline-offset-[6px] hover:decoration-primary-700"
                >
                  More about {scentFamily.toLowerCase()} scents
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </div>

            <dl className="grid content-start gap-6 sm:grid-cols-2">
              {notes.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-700">Notes</dt>
                  <dd className="mt-3">
                    <ul className="flex flex-wrap gap-2">
                      {notes.map((note) => (
                        <li key={note} className="rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-typography backdrop-blur-sm">
                          {note}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
              {scentFamily && (
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-700">Family</dt>
                  <dd className="mt-2 text-base font-semibold text-typography">{scentFamily}</dd>
                </div>
              )}
              {longevity && (
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-700">Lasts</dt>
                  <dd className="mt-2 text-base font-semibold text-typography">{longevity}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
