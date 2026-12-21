import { Star } from "lucide-react";

import type { Rating } from "@/lib/shopify/schema";

const STARS = 5;

/** Five stars filled to the rating, with the score and review count. */
export function RatingStars({ rating }: { rating: Rating }) {
  // Show any review scale (e.g. out of 10) on five stars.
  const outOfFive = (rating.value / rating.scaleMax) * STARS;
  const fill = `${Math.min(100, (outOfFive / STARS) * 100)}%`;
  const reviews = rating.count === 1 ? "review" : "reviews";

  return (
    <p className="flex items-center gap-1.5 text-xs text-typography/75">
      <span className="sr-only">
        Rated {outOfFive.toFixed(1)} out of 5 from {rating.count} {reviews}
      </span>
      <span aria-hidden="true" className="relative inline-flex">
        <span className="flex text-primary-200">
          {Array.from({ length: STARS }, (_, i) => (
            <Star key={i} className="size-3.5 fill-current" strokeWidth={0} />
          ))}
        </span>
        <span className="absolute inset-y-0 left-0 flex overflow-hidden text-primary-700" style={{ width: fill }}>
          {Array.from({ length: STARS }, (_, i) => (
            <Star key={i} className="size-3.5 shrink-0 fill-current" strokeWidth={0} />
          ))}
        </span>
      </span>
      <span aria-hidden="true" className="font-semibold tabular-nums text-typography">
        {outOfFive.toFixed(1)}
      </span>
      <span aria-hidden="true" className="tabular-nums">
        ({rating.count})
      </span>
    </p>
  );
}
