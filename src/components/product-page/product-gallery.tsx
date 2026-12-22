"use client";

import Image from "next/image";
import { useState } from "react";

import { Sachet } from "@/components/product/sachet";
import type { Image as ProductImage } from "@/lib/shopify/schema";

type Props = {
  title: string;
  images: ProductImage[];
  tone: { from: string; to: string };
  badge: string | null;
  soldOut: boolean;
};

/**
 * The product's photos with thumbnails. Until photos are uploaded to Shopify,
 * the illustrated bag stands in on the scent family's colour.
 */
export function ProductGallery({ title, images, tone, badge, soldOut }: Props) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  return (
    <div className="lg:sticky lg:top-28">
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[2rem]"
        style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
      >
        {current ? (
          <Image
            key={current.url}
            src={current.url}
            alt={current.altText ?? title}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0">
            <div aria-hidden="true" className="linen-texture absolute inset-0" />
            <div aria-hidden="true" className="absolute inset-x-[18%] top-[12%] bottom-[-8%] rounded-t-full bg-white/35" />
            <div aria-hidden="true" className="absolute top-[82%] left-1/2 h-[3%] w-[30%] -translate-x-1/2 rounded-[50%] bg-primary-950/12 blur-sm" />
            <div className="absolute left-1/2 top-0 w-[48%] -translate-x-1/2">
              <div className="sachet-sway">
                <Sachet className="h-auto w-full drop-shadow-[0_18px_24px_rgb(48_37_28/0.18)]" />
              </div>
            </div>
            <p className="absolute inset-x-0 bottom-5 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-typography/45 sm:text-[11px]">
              Illustration<span className="hidden sm:inline"> · photography coming soon</span>
            </p>
          </div>
        )}

        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          {badge ? (
            <span className="rounded-full bg-cream/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-800 shadow-sm">
              {badge}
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
      </div>

      {images.length > 1 && (
        <ul className="mt-4 flex gap-3 overflow-x-auto pb-1" aria-label="Product photos">
          {images.map((image, i) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                className="relative block size-20 overflow-hidden rounded-2xl ring-offset-2 ring-offset-white transition aria-pressed:ring-2 aria-pressed:ring-primary-700 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                <Image src={image.url} alt="" fill sizes="5rem" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
