import Link from "next/link";
import { Lock, Sparkles } from "lucide-react";

import { RatingStars } from "@/components/product/rating-stars";
import { formatMoney } from "@/lib/format";
import { shopHref } from "@/lib/shop/filters";
import { SPACE_LABELS, type Product } from "@/lib/shopify/schema";

import { AskAboutProduct } from "./ask-about-product";
import { ProductPurchase } from "./product-purchase";

/** Name, scent, price, pack choice and add to bag: the buying column. */
export function ProductInfo({ product }: { product: Product }) {
  const { scentFamily, notes, spaces, longevity } = product.fragrance;
  const prices = new Set(product.variants.map((v) => v.price.amount));
  const price = `${prices.size > 1 ? "From " : ""}${formatMoney(product.fromPrice)}`;
  const intro = product.description.split(/\n+/).find((line) => line.trim()) ?? "";

  return (
    <div>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-xs text-typography/60">
          <li>
            <Link href="/shop" className="hover:text-typography hover:underline">
              Shop
            </Link>
          </li>
          {scentFamily && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={shopHref({ space: null, scent: scentFamily, sort: "best-selling" })}
                  className="hover:text-typography hover:underline"
                >
                  {scentFamily}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-typography/85">
            {product.title}
          </li>
        </ol>
      </nav>

      {scentFamily && (
        <p className="mt-8 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
          <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
          {scentFamily} fragrance bag
        </p>
      )}
      <h1 className="mt-4 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl">
        {product.title}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="text-xl font-semibold tabular-nums text-typography">{price}</p>
        {product.rating && <RatingStars rating={product.rating} />}
      </div>

      {notes.length > 0 && (
        <p className="mt-5 text-sm text-typography/75">
          <span className="font-semibold text-typography">Notes of </span>
          {notes.join(", ")}
        </p>
      )}
      {intro && <p className="mt-4 max-w-xl text-base leading-relaxed text-typography/80">{intro}</p>}

      <ProductPurchase
        variants={product.variants.map(({ id, title, price, availableForSale }) => ({
          id,
          title,
          price,
          availableForSale,
        }))}
      />

      <ul className="mt-8 grid gap-3 border-t border-primary-700/15 pt-6 text-sm text-typography/80">
        {spaces.length > 0 && (
          <li className="flex items-start gap-3">
            <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary-700" />
            <span>
              Made for {spaces.map((s) => SPACE_LABELS[s].toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}
              {longevity ? `. Lasts ${longevity.charAt(0).toLowerCase()}${longevity.slice(1)}.` : "."}
            </span>
          </li>
        )}
        <li className="flex items-start gap-3">
          <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary-700" />
          <span>Secure checkout by Shopify.</span>
        </li>
      </ul>

      <div className="mt-6">
        <AskAboutProduct title={product.title} />
      </div>
    </div>
  );
}
