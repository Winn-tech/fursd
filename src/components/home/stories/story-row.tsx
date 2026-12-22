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

/**
 * A row of portrait stories. The card nearest the middle is the active one:
 * it stands taller and its clip plays. Swipe, use the arrows, or select a
 * card to bring it to the middle.
 */
export function StoryRow({ stories }: { stories: Story[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  // Open on the third story, so the row reads full on both sides from the start.
  const startAt = Math.min(2, stories.length - 1);
  const [active, setActive] = useState(startAt);
  const reduceMotion = useSyncExternalStore(subscribeMotion, reducedMotion, () => true);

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
    setActive(best);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(onScroll);
    observer.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [measure]);

  useEffect(() => {
    const track = trackRef.current;
    const card = track?.children[startAt] as HTMLElement | undefined;
    if (track && card) track.scrollLeft = card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;
  }, [startAt]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    const card = track?.children[index] as HTMLElement | undefined;
    if (!track || !card) return;
    track.scrollTo({
      left: card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const arrow =
    "grid size-11 place-items-center rounded-full border border-primary-700/30 bg-white/80 text-typography backdrop-blur transition hover:border-primary-700 hover:bg-primary-700 hover:text-cream disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

  return (
    <div className="mt-10" role="region" aria-roledescription="carousel" aria-label="New arrivals">
      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[calc(50%-36vw)] pb-2 [scrollbar-width:none] sm:gap-5 sm:px-[calc(50%-9.5rem)] lg:px-[calc(50%-10.5rem)] [&::-webkit-scrollbar]:hidden"
      >
        {stories.map((story, i) => {
          const isActive = i === active;
          const tone = scentTone(story.scentFamily as ScentFamily | null);
          return (
            <li
              key={story.id}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${stories.length}: ${story.title}`}
              className="flex w-[72vw] shrink-0 snap-center flex-col sm:w-[19rem] lg:w-[21rem]"
            >
              <div className="flex h-[26rem] items-center sm:h-[30rem] lg:h-[34rem]">
                <div
                  onClick={() => !isActive && goTo(i)}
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
        <button type="button" aria-label="Previous story" disabled={active === 0} onClick={() => goTo(active - 1)} className={arrow}>
          <ArrowLeft aria-hidden="true" className="size-4" />
        </button>
        <p className="min-w-16 text-center text-sm tabular-nums text-typography/60" aria-live="polite">
          {active + 1} / {stories.length}
        </p>
        <button
          type="button"
          aria-label="Next story"
          disabled={active === stories.length - 1}
          onClick={() => goTo(active + 1)}
          className={arrow}
        >
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}
