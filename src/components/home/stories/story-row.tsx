"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { scentTone } from "@/components/product/scent-tones";
import type { Story } from "@/lib/home/stories";
import type { ScentFamily } from "@/lib/shopify/schema";

import { StoryMedia } from "./story-media";
import { StoryProduct } from "./story-product";

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Copies of the stories in the track: one real set with a clone set either side. */
const COPIES = 3;

/**
 * A row of portrait stories that loops without end. The card nearest the
 * middle is the active one: it stands taller and its bag sways. Swipe, use
 * the arrows, or select a card to bring it to the middle.
 *
 * The track holds the stories three times. Scrolling settles in the middle
 * set; whenever it comes to rest in a clone set, the track jumps one set's
 * width back to the matching card in the middle, which looks identical.
 */
export function StoryRow({ stories }: { stories: Story[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const count = stories.length;
  // Open on the third story of the middle set, so the row reads full on both sides.
  const startAt = count + Math.min(2, count - 1);
  // Index into the tripled track; the story shown is position % count.
  const [position, setPosition] = useState(startAt);
  const positionRef = useRef(startAt);
  const active = position % count;
  const reduceMotion = useSyncExternalStore(subscribeMotion, reducedMotion, () => true);

  const centreOn = useCallback((index: number, smooth: boolean) => {
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (!track || !card) return;
    track.scrollTo({
      left: card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const middle = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDistance = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const distance = Math.abs(el.offsetLeft + el.offsetWidth / 2 - middle);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    positionRef.current = best;
    setPosition(best);
  }, []);

  /** Once scrolling stops in a clone set, jump to the same card in the middle set. */
  const recentre = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const index = positionRef.current;
    if (index >= count && index < count * 2) return;
    const first = track.children[0] as HTMLElement;
    const second = track.children[count] as HTMLElement;
    const setWidth = second.offsetLeft - first.offsetLeft;
    track.scrollLeft += index < count ? setWidth : -setWidth;
    positionRef.current = (index % count) + count;
    setPosition(positionRef.current);
  }, [count]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    let settle = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
      // Fallback for browsers without the scrollend event.
      window.clearTimeout(settle);
      settle = window.setTimeout(recentre, 150);
    };
    const onScrollEnd = () => {
      window.clearTimeout(settle);
      measure();
      recentre();
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", onScrollEnd);
    const observer = new ResizeObserver(() => centreOn(positionRef.current, false));
    observer.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", onScrollEnd);
      observer.disconnect();
    };
  }, [measure, recentre, centreOn]);

  useEffect(() => {
    centreOn(startAt, false);
  }, [startAt, centreOn]);

  const goTo = (index: number) => centreOn(index, !reduceMotion);
  const step = (delta: number) => goTo(positionRef.current + delta);

  const slides = Array.from({ length: COPIES }, (_, copy) =>
    stories.map((story, i) => ({ story, i, index: copy * count + i, clone: copy !== 1 })),
  ).flat();

  const arrow =
    "grid size-11 place-items-center rounded-full border border-primary-700/30 bg-white/80 text-typography backdrop-blur transition hover:border-primary-700 hover:bg-primary-700 hover:text-cream disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

  return (
    <div className="mt-10" role="region" aria-roledescription="carousel" aria-label="New arrivals">
      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[calc(50%-36vw)] pb-2 [scrollbar-width:none] sm:gap-5 sm:px-[calc(50%-9.5rem)] lg:px-[calc(50%-10.5rem)] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map(({ story, i, index, clone }) => {
          // Every copy of the active story is styled active, so the jump between sets can't be seen.
          const isActive = i === active;
          const tone = scentTone(story.scentFamily as ScentFamily | null);
          return (
            <li
              key={`${story.id}-${index}`}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${story.title}`}
              data-clone={clone || undefined}
              className="flex w-[72vw] shrink-0 snap-center flex-col sm:w-[19rem] lg:w-[21rem]"
            >
              <div className="flex h-[26rem] items-center sm:h-[30rem] lg:h-[34rem]">
                <div
                  onClick={() => index !== position && goTo(index)}
                  className={`w-full transition-[height,opacity] duration-500 ease-out ${
                    isActive ? "h-full" : "h-[84%] cursor-pointer opacity-90 hover:opacity-100"
                  }`}
                >
                  <StoryMedia story={story} tone={tone} active={isActive} reduceMotion={reduceMotion} />
                </div>
              </div>
              <div className="mt-3">
                <StoryProduct story={story} tone={tone} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" aria-label="Previous story" onClick={() => step(-1)} className={arrow}>
          <ArrowLeft aria-hidden="true" className="size-4" />
        </button>
        <p className="min-w-16 text-center text-sm tabular-nums text-typography/60" aria-live="polite">
          {active + 1} / {count}
        </p>
        <button type="button" aria-label="Next story" onClick={() => step(1)} className={arrow}>
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}
