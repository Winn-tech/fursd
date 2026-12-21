import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Sachet } from "./sachet";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/shopify/schema";

import { RatingStars } from "./rating-stars";
import { scentTone } from "./scent-tones";

const IMAGE_SIZES = "(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 78vw";

/**
 * A product in a listing: photo (or the illustrated bag until photos exist),
 * badge, scent, name, rating, price and pack count. The whole card links to
 * the product page.
 */
export function ProductCard({ product }: { product: Product }) {
  const href = `/products/${product.handle}`;
  const { scentFamily, notes } = product.fragrance;
  const tone = scentTone(scentFamily);
  const [photo, hoverPhoto] = product.featuredImage
    ? [product.featuredImage, product.images.find((img) => img.url !== product.featuredImage?.url)]
    : product.images;

  const prices = new Set(product.variants.map((v) => v.price.amount));
  const price = `${prices.size > 1 ? "From " : ""}${formatMoney(product.fromPrice)}`;
  const packs = product.variants.length;
  const scentLine = [scentFamily, ...notes.slice(0, 2)].filter(Boolean).join(" · ");
  const soldOut = !product.availableForSale;

  return (
    <article className="group relative flex h-full flex-col">
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem]"
        style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
      >
        {photo ? (
          <>
            <Image
              src={photo.url}
              alt={photo.altText ?? product.title}
              fill
              sizes={IMAGE_SIZES}
              className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
            />
            {hoverPhoto && (
              <Image
                src={hoverPhoto.url}
                alt=""
                fill
                sizes={IMAGE_SIZES}
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div aria-hidden="true" className="absolute inset-0">
            <div className="linen-texture absolute inset-0" />
            <div className="absolute inset-x-[16%] top-[10%] bottom-[-10%] rounded-t-full bg-white/35" />
            <div className="absolute top-[80%] left-1/2 h-[4%] w-[36%] -translate-x-1/2 rounded-[50%] bg-primary-950/12 blur-sm transition-transform duration-700 group-hover:scale-x-90" />
            <div className="absolute left-1/2 top-0 w-[58%] -translate-x-1/2">
              <div className="card-sway">
                <Sachet className="h-auto w-full drop-shadow-[0_14px_18px_rgb(48_37_28/0.16)]" />
              </div>
            </div>
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {product.badge ? (
            <span className="rounded-full bg-cream/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-800 shadow-sm">
              {product.badge}
            </span>
          ) : (
            <span />
          )}
          {soldOut && (
            <span className="rounded-full bg-typography px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cream">
              Sold out
            </span>
          )}
        </div>

        {/* Mouse shortcut; keyboard and screen-reader users use the title link. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full bg-typography/90 px-5 py-3 text-sm font-semibold text-cream backdrop-blur-sm transition duration-300 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
        >
          {soldOut ? "View details" : packs > 1 ? "Choose your pack" : "Shop now"}
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        {scentLine && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-600">
            {scentLine}
          </p>
        )}
        <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-[-0.01em] text-typography">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 after:rounded-[1.75rem] focus-visible:after:ring-2 focus-visible:after:ring-primary-700 focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-white"
          >
            {product.title}
          </Link>
        </h3>
        {product.rating && (
          <div className="mt-1.5">
            <RatingStars rating={product.rating} />
          </div>
        )}
        <div className="mt-auto flex items-baseline justify-between gap-3 pt-3">
          <p className="text-base font-semibold tabular-nums text-typography">{price}</p>
          {packs > 1 && (
            <p className="text-xs text-typography/70">{packs} pack sizes</p>
          )}
        </div>
      </div>
    </article>
  );
}
