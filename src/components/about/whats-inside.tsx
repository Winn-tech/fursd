import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { scentTone } from "@/components/product/scent-tones";
import { getProducts } from "@/lib/shopify/client";
import { SCENT_FAMILIES, type Product, type ScentFamily } from "@/lib/shopify/schema";

type Family = { family: ScentFamily; notes: string[]; bags: string[] };

/** Every note in the collection, grouped by scent family, in the families' usual order. */
function byFamily(products: Product[]): Family[] {
  const map = new Map<ScentFamily, { notes: Set<string>; bags: string[] }>();
  for (const product of products) {
    const family = product.fragrance.scentFamily;
    if (!family) continue;
    const entry = map.get(family) ?? { notes: new Set<string>(), bags: [] };
    product.fragrance.notes.forEach((note) => entry.notes.add(note));
    entry.bags.push(product.title);
    map.set(family, entry);
  }
  return SCENT_FAMILIES.filter((family) => map.has(family)).map((family) => ({
    family,
    notes: [...map.get(family)!.notes],
    bags: map.get(family)!.bags,
  }));
}

async function getFamilies(): Promise<Family[]> {
  try {
    return byFamily(await getProducts(100));
  } catch (error) {
    console.error("Scent notes unavailable:", error);
    return [];
  }
}

/**
 * "What's inside": every scent note in the collection, by family, read from
 * the products' fragrance metafields so it always matches the shop.
 */
export async function WhatsInside() {
  const families = await getFamilies();

  return (
    <section id="ingredients" aria-labelledby="ingredients-heading" className="scroll-mt-28 bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              What&apos;s inside
            </p>
            <h2
              id="ingredients-heading"
              className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              Every note, <span className="font-semibold">out in the open</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-typography/75 sm:text-base lg:col-span-5 lg:justify-self-end">
            Each bag is built around a few clear notes. Here is every note in the collection, by scent family.
            Each bag&apos;s own notes are listed on its page.
          </p>
        </div>

        {families.length > 0 && (
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {families.map(({ family, notes, bags }) => {
              const tone = scentTone(family);
              return (
                <li
                  key={family}
                  className="relative overflow-hidden rounded-[1.75rem] p-6"
                  style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
                >
                  <div aria-hidden="true" className="linen-texture absolute inset-0" />
                  <div className="relative">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-2xl font-light tracking-[-0.02em] text-typography">{family}</h3>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-700">
                        {bags.length} {bags.length === 1 ? "bag" : "bags"}
                      </p>
                    </div>
                    <ul aria-label={`${family} notes`} className="mt-5 flex flex-wrap gap-2">
                      {notes.map((note) => (
                        <li
                          key={note}
                          className="rounded-full border border-primary-700/20 bg-cream/70 px-3 py-1 text-xs text-primary-900"
                        >
                          {note}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 text-xs leading-relaxed text-typography/65">In {bags.join(", ")}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <Link
          href="/shop"
          className="group mt-10 inline-flex items-center gap-2 text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700"
        >
          Explore every bag
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
