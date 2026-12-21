import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { scentTone } from "@/components/product/scent-tones";
import { FAMILY_CHARACTER } from "@/lib/discover/families";
import { shopHref } from "@/lib/shop/filters";
import { getCatalogue } from "@/lib/shopify/client";
import { SCENT_FAMILIES, SPACE_LABELS, SPACES } from "@/lib/shopify/schema";

/** The six scent families, each with its notes and a way into its bags. */
export async function ScentFamilies() {
  const catalogue = (await getCatalogue()) ?? [];

  return (
    <section id="families" aria-labelledby="families-heading" className="scroll-mt-28 bg-primary-100 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              Scent families
            </p>
            <h2
              id="families-heading"
              className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              Six families, <span className="font-semibold">one for every mood</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-typography/75 sm:text-base lg:col-span-5 lg:justify-self-end">
            Every FURSD bag belongs to a family. Find the one you love, then explore every bag in it.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {SCENT_FAMILIES.map((family) => {
            const bags = catalogue.filter((p) => p.fragrance.scentFamily === family);
            const notes = [...new Set(bags.flatMap((p) => p.fragrance.notes))].slice(0, 5);
            const spaces = SPACES.filter((s) => bags.some((p) => p.fragrance.spaces.includes(s)));
            const tone = scentTone(family);
            const { mood, text } = FAMILY_CHARACTER[family];

            return (
              <li
                key={family}
                id={`family-${family.toLowerCase()}`}
                className="flex scroll-mt-28 flex-col overflow-hidden rounded-[1.75rem] bg-white"
              >
                <div
                  className="relative flex h-28 items-end justify-between p-5"
                  style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
                >
                  <div aria-hidden="true" className="linen-texture absolute inset-0" />
                  <h3 className="relative text-2xl font-light tracking-[-0.02em] text-typography">{family}</h3>
                  <p className="relative text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-800">
                    {mood}
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm leading-relaxed text-typography/75">{text}</p>
                  {notes.length > 0 && (
                    <ul aria-label={`${family} notes`} className="mt-4 flex flex-wrap gap-1.5">
                      {notes.map((note) => (
                        <li key={note} className="rounded-full bg-primary-50 px-2.5 py-1 text-xs text-typography/80">
                          {note}
                        </li>
                      ))}
                    </ul>
                  )}
                  {spaces.length > 0 && (
                    <p className="mt-4 text-xs text-typography/60">
                      Made for {spaces.map((s) => SPACE_LABELS[s].toLowerCase()).join(", ")}
                    </p>
                  )}
                  <div className="mt-auto pt-5">
                    {bags.length > 0 ? (
                      <Link
                        href={shopHref({ space: null, scent: family, sort: "best-selling" })}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-typography"
                      >
                        Shop {bags.length} {family.toLowerCase()} {bags.length === 1 ? "bag" : "bags"}
                        <span
                          aria-hidden="true"
                          className="grid size-7 place-items-center rounded-full border border-primary-700/25 transition-colors group-hover:border-primary-700 group-hover:bg-primary-700 group-hover:text-cream"
                        >
                          <ArrowUpRight className="size-3.5" />
                        </span>
                      </Link>
                    ) : (
                      <p className="text-sm text-typography/55">New {family.toLowerCase()} scents coming soon</p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
