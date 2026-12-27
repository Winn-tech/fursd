import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Sachet } from "@/components/product/sachet";
import { getCustomerAccountUrl } from "@/lib/shopify/config";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

/**
 * Accounts are hosted by Shopify, so this sends people there once
 * SHOPIFY_CUSTOMER_ACCOUNT_URL is set. Until then it explains what to do.
 */
export default function AccountPage() {
  const accountUrl = getCustomerAccountUrl();
  if (accountUrl) redirect(accountUrl);

  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-10 px-6 py-16 sm:flex-row sm:gap-16 lg:py-24">
        <Sachet className="h-48 w-auto shrink-0 sm:h-64" />
        <div>
          <h1 className="text-4xl font-extralight leading-[1.05] tracking-[-0.04em] text-typography sm:text-5xl">
            Accounts are coming soon
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-typography/80">
            You don’t need one to shop. After you order, your confirmation email links to a page where you can follow
            your delivery.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href="/shop"
              className="rounded-full bg-primary-700 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
            >
              Shop fragrance bags
            </Link>
            <Link
              href="/contact"
              className="text-sm font-semibold text-typography underline decoration-primary-400 underline-offset-[6px] transition-colors hover:decoration-primary-700"
            >
              Get help with an order
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
