import type { Metadata } from "next";
import { Suspense } from "react";

import { ShopCatalogue } from "@/components/shop/shop-catalogue";
import { ShopHero } from "@/components/shop/shop-hero";
import { ShopSkeleton } from "@/components/shop/shop-skeleton";

export const metadata: Metadata = {
  title: "Shop fragrance bags",
  description:
    "Shop FURSD's naturally scented fragrance bags for closets, drawers, dressers, cars and every corner of the home.",
};

/**
 * The shop. Products come from Shopify (Storefront API), filtered by space
 * and scent family from the URL. The heading is prerendered; the catalogue
 * reads the URL, so it streams in inside the Suspense boundary.
 */
export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <main>
      <ShopHero />
      <div className="bg-white">
        <div className="mx-auto max-w-7xl px-6 pb-24 pt-10 lg:px-10 lg:pt-12">
          <Suspense fallback={<ShopSkeleton />}>
            <ShopCatalogue searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
