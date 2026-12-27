import type { Metadata } from "next";
import { Suspense } from "react";

import { BagContents } from "@/components/cart/bag-contents";

export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false },
};

/**
 * The bag. The heading is prerendered; the contents depend on the visitor's
 * cookie, so they stream in inside the Suspense boundary.
 */
export default function CartPage() {
  return (
    <main className="flex-1 bg-cream">
      <div className="mx-auto min-h-[32rem] max-w-7xl px-6 pb-20 pt-10 lg:px-10 lg:pb-28 lg:pt-14">
        <h1 className="text-4xl font-extralight tracking-[-0.04em] text-typography sm:text-5xl">Your bag</h1>
        <Suspense
          fallback={
            <div role="status" className="mt-8 h-40 animate-pulse rounded-[1.75rem] bg-primary-100">
              <span className="sr-only">Opening your bag…</span>
            </div>
          }
        >
          <BagContents />
        </Suspense>
      </div>
    </main>
  );
}
