import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { ProductCarousel, type ProductFilter } from "@/components/product/product-carousel";
import { getPopularProducts } from "@/lib/shopify/client";
import { SPACE_LABELS, SPACES } from "@/lib/shopify/schema";

/**
 * A row of best-selling bags for first-timers, in the same scrolling format
 * as the homepage's "Most wanted". Hidden when there is nothing to show.
 */
export async function DiscoverProducts() {
  const products = await getPopularProducts(12);
  if (products.length === 0) return null;

  const filters: ProductFilter[] = [
    { id: "all", label: "All" },
    ...SPACES.filter((space) => products.some((p) => p.fragrance.spaces.includes(space))).map((space) => ({
      id: space,
      label: SPACE_LABELS[space],
    })),
  ];

  return (
    <section aria-labelledby="discover-products-heading" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
              <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
              New to FURSD
            </p>
            <h2
              id="discover-products-heading"
              className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
            >
              The bags most people <span className="font-semibold">start with</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-typography/75">
              Our bestsellers, an easy first step into every space and scent family.
            </p>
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
          label="Bestselling fragrance bags to start with"
          filters={filters}
          items={products.map((product) => ({
            id: product.id,
            spaces: product.fragrance.spaces,
            card: <ProductCard product={product} />,
          }))}
        />
      </div>
    </section>
  );
}
