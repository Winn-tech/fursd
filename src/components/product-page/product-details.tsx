import { Plus } from "lucide-react";
import type { ReactNode } from "react";

import { STORE_FACTS } from "@/lib/chat/store-info";
import type { Product } from "@/lib/shopify/schema";

function Detail({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-primary-700/15">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold text-typography focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden="true" className="size-4 shrink-0 text-primary-700 transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <div className="pb-6 text-sm leading-relaxed text-typography/80">{children}</div>
    </details>
  );
}

/**
 * The full description and practical details. The description is shown as
 * plain text paragraphs; Shopify's HTML is never injected into the page.
 * Store policies appear only once they are filled in store-info.ts.
 */
export function ProductDetails({ product }: { product: Product }) {
  // The first paragraph already introduces the bag beside the price.
  const paragraphs = product.description.split(/\n+/).map((p) => p.trim()).filter(Boolean).slice(1);
  const shipping = [STORE_FACTS.shipping, STORE_FACTS.returns].filter(Boolean);

  return (
    <section aria-labelledby="details-heading" className="bg-white pb-20 lg:pb-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-10">
        <div>
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            The details
          </p>
          <h2 id="details-heading" className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl">
            Good to <span className="font-semibold">know</span>
          </h2>
        </div>

        <div className="border-t border-primary-700/15">
          {paragraphs.length > 0 && (
            <Detail title="About this bag" open>
              <div className="space-y-3">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Detail>
          )}
          <Detail title="How to use" open={paragraphs.length === 0}>
            <p>
              Hang it or lay it where air moves gently: on a rail, in a drawer, from a handle. Keep it out of direct
              sunlight and away from damp, and avoid resting it on delicate fabrics that could mark.
            </p>
            {STORE_FACTS.care && <p className="mt-3">{STORE_FACTS.care}</p>}
          </Detail>
          {STORE_FACTS.safety && <Detail title="Safety">{STORE_FACTS.safety}</Detail>}
          {shipping.length > 0 && (
            <Detail title="Shipping and returns">
              <div className="space-y-3">
                {shipping.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            </Detail>
          )}
        </div>
      </div>
    </section>
  );
}
