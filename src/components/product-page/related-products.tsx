import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { ProductCarousel } from "@/components/product/product-carousel";
import { getCatalogue } from "@/lib/shopify/client";
import type { Product } from "@/lib/shopify/schema";

const MAX_RELATED = 8;

/** Bags that share this one's scent family or spaces. Hidden when none do. */
export async function RelatedProducts({ product }: { product: Product }) {
  const catalogue = await getCatalogue();
  if (!catalogue) return null;

  const { scentFamily, spaces } = product.fragrance;
  const related = catalogue
    .filter((p) => p.handle !== product.handle)
    .map((p) => ({
      product: p,
      score:
        (scentFamily && p.fragrance.scentFamily === scentFamily ? 2 : 0) +
        p.fragrance.spaces.filter((s) => spaces.includes(s)).length +
        (p.availableForSale ? 0.5 : 0),
    }))
    .filter((entry) => entry.score >= 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RELATED)
    .map((entry) => entry.product);
  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="bg-cream py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              Pairs well with
            </p>
            <h2 id="related-heading" className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl">
              You may also <span className="font-semibold">love</span>
            </h2>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700 lg:self-auto"
          >
            Shop all fragrance bags
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <ProductCarousel
          label={`Fragrance bags similar to ${product.title}`}
          filters={[{ id: "all", label: "All" }]}
          items={related.map((p) => ({ id: p.id, spaces: p.fragrance.spaces, card: <ProductCard product={p} /> }))}
        />
      </div>
    </section>
  );
}
