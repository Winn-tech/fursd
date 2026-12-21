"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Space } from "@/lib/shopify/schema";

export type ProductFilter = { id: Space | "all"; label: string };

type Item = { id: string; spaces: Space[]; card: ReactNode };

type ScrollState = {
  start: boolean;
  end: boolean;
  progress: number;
  visible: number;
};

/**
 * A scrolling row of product cards, with space filters (shown when there is
 * more than one), arrows and a progress line. Cards arrive already rendered
 * from the server.
 */
type Props = {
  /** Names the row for screen readers, e.g. "Most wanted fragrance bags". */
  label: string;
  filters: ProductFilter[];
  items: Item[];
};

export function ProductCarousel({ label, filters, items }: Props) {
  const [filter, setFilter] = useState<ProductFilter["id"]>("all");
  const [scroll, setScroll] = useState<ScrollState>({
    start: true,
    end: false,
    progress: 0,
    visible: 1,
  });
  const trackRef = useRef<HTMLUListElement>(null);

  const shown =
    filter === "all"
      ? items
      : items.filter((item) => item.spaces.includes(filter));
  const activeLabel = filters.find((f) => f.id === filter)?.label ?? "All";

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setScroll({
      start: track.scrollLeft <= 4,
      end: track.scrollLeft >= max - 4,
      progress: max > 0 ? track.scrollLeft / max : 0,
      visible:
        track.scrollWidth > 0
          ? Math.min(1, track.clientWidth / track.scrollWidth)
          : 1,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();
    track.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  // A new filter starts the row from the beginning.
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    measure();
  }, [filter, measure]);

  const page = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    track.scrollBy({
      left: direction * track.clientWidth * 0.9,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const arrowClass =
    "grid size-11 place-items-center rounded-full border border-primary-700/30 text-typography transition hover:border-primary-700 hover:bg-primary-700 hover:text-cream disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";
  const scrollable = !(scroll.start && scroll.end);

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between gap-4">
        {filters.length > 1 ? (
          <div
            role="group"
            aria-label="Filter by space"
            className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className="shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 aria-pressed:border-primary-700 aria-pressed:bg-primary-700 aria-pressed:text-cream border-primary-200 text-typography hover:border-primary-700"
              >
                {f.label}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button
            type="button"
            aria-label="Previous products"
            disabled={scroll.start}
            onClick={() => page(-1)}
            className={arrowClass}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next products"
            disabled={scroll.end}
            onClick={() => page(1)}
            className={arrowClass}
          >
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {filter === "all"
          ? `Showing all ${shown.length} fragrance bags`
          : `Showing ${shown.length} fragrance bags for ${activeLabel.toLowerCase()}`}
      </p>

      <ul
        ref={trackRef}
        aria-label={label}
        className="-mx-6 mt-8 flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto px-6 pb-2 [scrollbar-width:none] lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {shown.map((item) => (
          <li
            key={item.id}
            className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2.15)] lg:w-[calc((100%-3*1.25rem)/4)]"
          >
            {item.card}
          </li>
        ))}
      </ul>

      {scrollable && (
        <div
          aria-hidden="true"
          className="relative mt-8 h-0.5 overflow-hidden rounded-full bg-primary-200"
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-primary-700 transition-transform duration-150 ease-out"
            style={{
              width: `${scroll.visible * 100}%`,
              transform: `translateX(${(scroll.progress * (1 - scroll.visible) * 100) / scroll.visible}%)`,
            }}
          />
        </div>
      )}
    </div>
  );
}
