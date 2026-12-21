import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { getProducts } from "@/lib/shopify/client";
import { SPACE_LABELS, type Product, type Space } from "@/lib/shopify/schema";

import { SpaceScene } from "./space-scenes";

type Tile = {
  space: Space;
  line: string;
  /** Background and grid placement. */
  tone: string;
  layout: string;
};

const TILES: Tile[] = [
  {
    space: "closets",
    line: "Wardrobes, linen cupboards and hanging clothes.",
    tone: "#efe5d4",
    layout: "lg:col-span-2 lg:row-span-2",
  },
  {
    space: "drawers",
    line: "Folded knits, lingerie and linens, kept fresh.",
    tone: "#ece6da",
    layout: "lg:col-span-2",
  },
  {
    space: "dressers",
    line: "Bedroom dressers and vanity tables.",
    tone: "#f2e7dd",
    layout: "lg:col-span-2",
  },
  {
    space: "cars",
    line: "A calm, natural freshness on every drive.",
    tone: "#e9e4d8",
    layout: "lg:col-span-2",
  },
  {
    space: "home",
    line: "Entryways, bathrooms, guest rooms and beyond.",
    tone: "#f0e9de",
    layout: "lg:col-span-2",
  },
];

async function countBySpace(): Promise<Partial<Record<Space, number>>> {
  let products: Product[];
  try {
    products = await getProducts(100);
  } catch (error) {
    console.error("Space counts unavailable:", error);
    return {};
  }
  const counts: Partial<Record<Space, number>> = {};
  for (const product of products) {
    for (const space of product.fragrance.spaces) counts[space] = (counts[space] ?? 0) + 1;
  }
  return counts;
}

/**
 * "Shop by space": one tile per space a bag is made for, each with a line
 * drawing of the space and a link to the bags for it.
 */
export async function ShopBySpace() {
  const counts = await countBySpace();

  return (
    <section aria-labelledby="spaces-heading" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              Shop by space
            </p>
            <h2
              id="spaces-heading"
              className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              Made for the places <span className="font-semibold">you keep closest</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-typography/75 sm:text-base lg:col-span-5 lg:justify-self-end">
            Every bag is sized and scented for where it lives, from the wardrobe rail to the rear-view
            mirror.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:auto-rows-[15.5rem] lg:grid-cols-6 lg:gap-5">
          {TILES.map((tile, i) => {
            const count = counts[tile.space];
            const label = SPACE_LABELS[tile.space];
            const tall = i === 0;
            return (
              <li key={tile.space} className={`${tile.layout} ${tall ? "sm:col-span-2" : ""}`}>
                <Link
                  href={`/shop?space=${tile.space}`}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-6 text-typography outline-none ring-primary-700 ring-offset-4 focus-visible:ring-2 ${tall ? "min-h-[24rem]" : "sm:min-h-[15rem] sm:flex-row sm:items-stretch sm:gap-4"}`}
                  style={{ backgroundColor: tile.tone }}
                >
                  <div aria-hidden="true" className="linen-texture absolute inset-0" />
                  {/* The drawing has its own area, so it never sits under the text. */}
                  <div
                    className={`relative ${tall ? "min-h-[13rem] flex-1" : "h-40 sm:order-last sm:h-auto sm:w-[44%] sm:shrink-0"}`}
                  >
                    <SpaceScene
                      space={tile.space}
                      className="absolute inset-0 h-full w-full text-primary-700/80 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <span className={`relative mt-4 block ${tall ? "" : "sm:mt-0 sm:flex sm:flex-1 sm:flex-col sm:justify-end"}`}>
                    {count ? (
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-700">
                        {count} {count === 1 ? "scent" : "scents"}
                      </span>
                    ) : null}
                    <span className={`mt-1 flex items-center gap-3 font-light tracking-[-0.02em] ${tall ? "text-3xl" : "text-2xl"}`}>
                      {label}
                      <span
                        aria-hidden="true"
                        className="grid size-8 place-items-center rounded-full border border-primary-700/25 text-primary-800 transition-colors duration-300 group-hover:border-primary-700 group-hover:bg-primary-700 group-hover:text-cream"
                      >
                        <ArrowUpRight className="size-3.5" />
                      </span>
                    </span>
                    <span className="mt-1.5 block max-w-xs text-sm leading-relaxed text-typography/70">{tile.line}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
