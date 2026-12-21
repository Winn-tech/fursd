import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/lib/shopify/schema";

/** The guide tile sits after this many bags, once there are enough to follow it. */
const GUIDE_AFTER = 5;

/**
 * The bags, in a grid. In a longer list, a tile pointing to the placement
 * guides breaks up the rows.
 */
export function ShopGrid({ products }: { products: Product[] }) {
  const showGuide = products.length > GUIDE_AFTER;

  return (
    <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => (
        <ProductItem key={product.id} product={product} guide={showGuide && i === GUIDE_AFTER - 1} />
      ))}
    </ul>
  );
}

function ProductItem({ product, guide }: { product: Product; guide: boolean }) {
  return (
    <>
      <li>
        <ProductCard product={product} />
      </li>
      {guide && (
        <li className="sm:col-span-2 lg:col-span-1">
          <GuideTile />
        </li>
      )}
    </>
  );
}

function GuideTile() {
  return (
    <Link
      href="/journal#home-fragrance-guides"
      className="group luxe-backdrop relative flex h-full min-h-[20rem] flex-col justify-between overflow-hidden rounded-[1.75rem] p-7 text-cream outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-4"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-300">From the Journal</p>
      <div>
        <h3 className="text-2xl font-light leading-snug tracking-[-0.02em]">
          Not sure <span className="font-semibold">where each bag goes?</span>
        </h3>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream/75">
          Our placement guides show where each bag works best, room by room.
        </p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
          Read the guides
          <span className="grid size-8 place-items-center rounded-full border border-cream/30 transition-colors group-hover:bg-cream group-hover:text-typography">
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </span>
        </span>
      </div>
    </Link>
  );
}
