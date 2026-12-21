import { RatingStars } from "@/components/product/rating-stars";
import { getTestimonials } from "@/lib/reviews/get-testimonials";
import { overallRating } from "@/lib/reviews/schema";
import { getProducts } from "@/lib/shopify/client";

import { ReviewsSlider } from "./reviews-slider";

async function catalogueRating() {
  try {
    return overallRating(await getProducts(100));
  } catch {
    return null;
  }
}

/**
 * Customer reviews, created by the admin in Shopify. The overall score comes
 * from the products' review metafields. Hidden when there are no reviews.
 */
export async function Reviews() {
  const [{ items, isSample }, rating] = await Promise.all([getTestimonials(8), catalogueRating()]);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="reviews-heading" className="relative bg-cream py-20 lg:py-28">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:gap-10 lg:px-10">
        <div className="lg:col-span-4">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Reviews
          </p>
          <h2
            id="reviews-heading"
            className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            Loved in closets, cars and <span className="font-semibold">every room</span>
          </h2>
          {rating && (
            <div className="mt-6">
              <RatingStars rating={rating} />
            </div>
          )}
          {isSample && (
            <p className="mt-6 inline-block rounded-full border border-dashed border-primary-700/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-700">
              Sample reviews
            </p>
          )}
        </div>
        <div className="lg:col-span-8 lg:col-start-5">
          <ReviewsSlider items={items} />
        </div>
      </div>
    </section>
  );
}
