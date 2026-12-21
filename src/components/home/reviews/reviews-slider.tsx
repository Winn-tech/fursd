"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { useState } from "react";

import type { Testimonial } from "@/lib/reviews/schema";

function Stars({ rating }: { rating: number }) {
  return (
    <p className="flex items-center gap-0.5 text-primary-700">
      <span className="sr-only">Rated {rating} out of 5</span>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`size-3.5 fill-current ${i < rating ? "" : "text-primary-200"}`}
          strokeWidth={0}
        />
      ))}
    </p>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/** One review at a time, moved with the arrows or the numbered bars. Never moves by itself. */
export function ReviewsSlider({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const total = items.length;
  const review = items[index];
  const go = (next: number) => setIndex((next + total) % total);

  const arrowClass =
    "grid size-11 place-items-center rounded-full border border-primary-700/30 text-typography transition hover:border-primary-700 hover:bg-primary-700 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Customer reviews">
      <p aria-live="polite" className="sr-only">
        Review {index + 1} of {total}, by {review.author}
      </p>
      <div
        key={review.id}
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${total}`}
        className="quote-in relative rounded-[2rem] bg-white px-7 pb-8 pt-9 shadow-[0_30px_60px_-45px_rgb(48_37_28/0.45)] sm:px-12 sm:pb-10 sm:pt-12"
      >
        <span aria-hidden="true" className="absolute left-0 top-12 h-16 w-[3px] rounded-r-full bg-primary-700 sm:top-14" />
        {review.rating && <Stars rating={review.rating} />}
        <blockquote className="mt-5">
          <p className="text-xl font-light leading-[1.45] tracking-[-0.01em] text-typography sm:text-2xl">
            {review.quote}
          </p>
        </blockquote>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-primary-200 pt-5">
          <p className="text-sm">
            <span className="font-semibold text-typography">{review.author}</span>
            {review.location && <span className="text-typography/60"> · {review.location}</span>}
          </p>
          {review.product && (
            <Link
              href={`/products/${review.product.handle}`}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-700 underline decoration-primary-300 underline-offset-4 hover:decoration-primary-700"
            >
              On {review.product.title}
            </Link>
          )}
        </div>
      </div>

      {total > 1 && (
        <div className="mt-6 flex items-center gap-5">
          <p className="text-xs font-semibold tabular-nums tracking-[0.2em] text-typography/70" aria-hidden="true">
            {pad(index + 1)} <span className="text-typography/35">/ {pad(total)}</span>
          </p>
          <div className="flex flex-1 gap-1.5">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show review ${i + 1}`}
                aria-current={i === index || undefined}
                className="group h-6 flex-1 focus-visible:outline-2 focus-visible:outline-primary-700"
              >
                <span
                  className={`block h-0.5 rounded-full transition-colors ${i === index ? "bg-primary-700" : "bg-primary-200 group-hover:bg-primary-400"}`}
                />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous review" onClick={() => go(index - 1)} className={arrowClass}>
              <ArrowLeft aria-hidden="true" className="size-4" />
            </button>
            <button type="button" aria-label="Next review" onClick={() => go(index + 1)} className={arrowClass}>
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
