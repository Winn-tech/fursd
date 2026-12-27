import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Sachet } from "@/components/product/sachet";
import { getBag } from "@/lib/cart/get-bag";
import type { Bag } from "@/lib/cart/schema";
import { formatMoney } from "@/lib/format";

import { BagLineItem } from "./bag-line";

const primaryButton =
  "group inline-flex items-center justify-center gap-3 rounded-full bg-typography px-6 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700";

/** The bag's lines and total, or what to do when there are none. */
export async function BagContents() {
  const bag = await getBag();

  if (!bag) {
    return (
      <p role="alert" className="mt-10 max-w-md text-base leading-relaxed text-typography/75">
        We couldn&apos;t open your bag just now. Nothing in it is lost: please refresh the page in a moment.
      </p>
    );
  }
  if (!bag.subtotal) return <EmptyBag />;

  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
      <ul className="border-b border-primary-700/15 lg:col-span-7">
        {bag.lines.map((line) => (
          <BagLineItem key={line.id} line={line} />
        ))}
      </ul>
      <BagSummary bag={bag} subtotal={formatMoney(bag.subtotal)} />
    </div>
  );
}

function BagSummary({ bag, subtotal }: { bag: Bag; subtotal: string }) {
  return (
    <section
      aria-labelledby="bag-summary-heading"
      className="rounded-[1.75rem] bg-primary-100 p-6 sm:p-8 lg:sticky lg:top-28 lg:col-span-5"
    >
      <h2 id="bag-summary-heading" className="text-lg font-semibold text-typography">
        Summary
      </h2>
      <p aria-live="polite" className="mt-5 flex items-baseline justify-between gap-4 text-typography">
        <span className="text-sm text-typography/75">
          Subtotal, {bag.totalQuantity} {bag.totalQuantity === 1 ? "item" : "items"}
        </span>
        <span className="text-2xl font-light tabular-nums tracking-[-0.02em]">{subtotal}</span>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-typography/70">
        Shipping and taxes are worked out at checkout.
      </p>
      {bag.checkoutUrl ? (
        <a href={bag.checkoutUrl} className={`${primaryButton} mt-6 w-full`}>
          Checkout
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
        </a>
      ) : (
        <p className="mt-6 rounded-2xl border border-dashed border-primary-700/40 px-4 py-3 text-sm leading-relaxed text-typography/80">
          This is a sample bag. Checkout opens once the store is live.
        </p>
      )}
      <Link
        href="/shop"
        className="mt-5 block text-center text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700"
      >
        Keep shopping
      </Link>
    </section>
  );
}

function EmptyBag() {
  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <div aria-hidden="true" className="sachet-sway mx-auto w-20">
        <Sachet className="h-auto w-full" />
      </div>
      <p className="mt-8 text-xl font-light tracking-[-0.02em] text-typography">Nothing in here yet.</p>
      <p className="mt-2 text-sm leading-relaxed text-typography/75">
        Start with the space you open most, or let a story point the way.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <Link href="/shop" className={primaryButton}>
          Shop fragrance bags
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          href="/journal"
          className="text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700"
        >
          Read the Journal
        </Link>
      </div>
    </div>
  );
}
