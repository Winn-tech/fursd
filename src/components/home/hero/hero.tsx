import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";

import { HeroScene } from "./hero-scene";

const delay = (ms: number) => ({ "--hero-delay": `${ms}ms` }) as CSSProperties;

const POINTS = [
  { number: "01", label: "Naturally scented" },
  { number: "02", label: "Thoughtfully crafted" },
  { number: "03", label: "For every corner of your home" },
];

/**
 * Homepage hero: editorial copy beside an illustrated fragrance bag hanging
 * in a linen alcove, with the spaces it is made for floating around it.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute -right-40 -top-40 -z-10 size-[38rem] rounded-full bg-primary-200/50 blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 pb-16 pt-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10 lg:px-10 lg:pb-24 lg:pt-16">
        <div>
          <p
            className="hero-rise flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700"
            style={delay(0)}
          >
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Luxury Home Fragrance
          </p>

          <h1
            id="hero-heading"
            className="hero-rise mt-7 text-[2.9rem] leading-[1.02] tracking-[-0.035em] text-typography sm:text-6xl lg:text-[4rem] xl:text-[4.6rem]"
            style={delay(90)}
          >
            <span className="block font-light">Naturally Scented</span>{" "}
            <span className="block font-light">
              for{" "}
              <span className="relative inline-block font-normal italic text-primary-700">
                Beautiful
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 24"
                  preserveAspectRatio="none"
                  className="absolute -bottom-[0.18em] left-0 h-[0.3em] w-full"
                  fill="none"
                >
                  <path
                    d="M4 20 C 60 6, 140 4, 296 14"
                    pathLength={1}
                    className="swash-path"
                    stroke="#c5aa83"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>{" "}
            <span className="block font-bold">Spaces</span>
          </h1>

          <p
            className="hero-rise mt-8 max-w-lg text-base leading-relaxed text-typography/80 sm:text-lg"
            style={delay(180)}
          >
            Luxury fragrance bags thoughtfully crafted to bring lasting freshness to closets,
            drawers, dressers, cars, and every corner of your home
          </p>

          <div className="hero-rise mt-9 flex flex-wrap items-center gap-4" style={delay(270)}>
            <Link
              href="/shop"
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-primary-700 px-7 py-3.5 text-sm font-semibold text-cream shadow-[0_12px_30px_-12px_rgb(108_80_45/0.7)] outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full rounded-full bg-primary-900 transition-transform duration-500 ease-out group-hover:translate-x-0"
              />
              <span className="relative">Shop the Collection</span>
              <ArrowRight
                aria-hidden="true"
                className="relative size-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/discover#finder"
              className="inline-flex items-center rounded-full border border-primary-700/40 px-7 py-3.5 text-sm font-semibold text-typography outline-none transition-colors hover:border-primary-700 hover:bg-primary-200/50 focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            >
              Find your scent
            </Link>
          </div>

          <ul
            className="hero-rise mt-12 grid max-w-xl grid-cols-1 gap-4 border-t border-primary-200 pt-6 sm:grid-cols-3"
            style={delay(360)}
          >
            {POINTS.map((point) => (
              <li key={point.number} className="flex items-baseline gap-3 sm:block">
                <span className="text-xs font-semibold tabular-nums tracking-[0.2em] text-primary-600">
                  {point.number}
                </span>
                <span className="text-sm font-medium leading-snug text-typography sm:mt-1.5 sm:block">
                  {point.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-rise" style={delay(200)}>
          <HeroScene />
        </div>
      </div>
    </section>
  );
}
