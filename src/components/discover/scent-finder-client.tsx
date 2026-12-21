"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useId, useState } from "react";

import { SpaceScene } from "@/components/home/spaces/space-scenes";
import { ProductCard } from "@/components/product/product-card";
import { scentTone } from "@/components/product/scent-tones";
import { openChat } from "@/lib/chat/open-chat";
import { findScents, MOODS, type FinderAnswers, type Mood } from "@/lib/discover/finder";
import { shopHref } from "@/lib/shop/filters";
import { SPACE_LABELS, SPACES, type Product, type Space } from "@/lib/shopify/schema";

/** How each space reads in "I'm looking for a bag for my …". */
const SPACE_PHRASE: Record<Space, string> = {
  closets: "closet",
  drawers: "drawers",
  dressers: "dresser",
  cars: "car",
  home: "home",
};

const tile =
  "relative flex cursor-pointer items-center gap-3 rounded-2xl border bg-white p-3 text-left transition-colors has-[:checked]:border-primary-700 has-[:checked]:bg-primary-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-700 has-[:focus-visible]:ring-offset-2 border-primary-700/15 hover:border-primary-700/50";

/**
 * Two questions, answered with bags. Results update as soon as an answer
 * changes; the questions are ordinary radio buttons, so they work with a
 * keyboard and screen readers as expected.
 */
export function ScentFinderClient({ catalogue }: { catalogue: Product[] }) {
  const [answers, setAnswers] = useState<FinderAnswers>({ space: null, mood: null });
  const name = useId();
  const answered = answers.space !== null || answers.mood !== null;
  const { products, exact } = findScents(catalogue, answers);

  const mood = MOODS.find((m) => m.id === answers.mood);
  const question = [
    "I'm looking for a fragrance bag",
    answers.space && `for my ${SPACE_PHRASE[answers.space]}`,
    mood && `that smells ${mood.label.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section id="finder" aria-labelledby="finder-heading" className="scroll-mt-28 bg-white py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:gap-14 lg:px-10">
        <div className="lg:col-span-5">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Find your scent
          </p>
          <h2
            id="finder-heading"
            className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl"
          >
            Two questions, <span className="font-semibold">your perfect bag</span>
          </h2>

          <fieldset className="mt-9">
            <legend className="text-sm font-semibold text-typography">
              <span className="mr-2 tabular-nums text-primary-600">01</span>Where will it live?
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {SPACES.map((space) => (
                <label key={space} className={`${tile} flex-col !items-center !gap-1 pb-3 pt-2 text-center`}>
                  <input
                    type="radio"
                    name={`${name}-space`}
                    value={space}
                    checked={answers.space === space}
                    onChange={() => setAnswers((a) => ({ ...a, space }))}
                    className="sr-only"
                  />
                  <SpaceScene space={space} className="h-12 w-full text-primary-700/75" />
                  <span className="text-xs font-medium text-typography sm:text-[13px]">{SPACE_LABELS[space]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="text-sm font-semibold text-typography">
              <span className="mr-2 tabular-nums text-primary-600">02</span>Which mood do you love?
            </legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {MOODS.map((option) => {
                const tone = scentTone(option.families[0]);
                return (
                  <label key={option.id} className={tile}>
                    <input
                      type="radio"
                      name={`${name}-mood`}
                      value={option.id}
                      checked={answers.mood === option.id}
                      onChange={() => setAnswers((a) => ({ ...a, mood: option.id as Mood }))}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="size-9 shrink-0 rounded-full ring-1 ring-primary-700/15"
                      style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
                    />
                    <span>
                      <span className="block text-sm font-medium text-typography">{option.label}</span>
                      <span className="block text-xs text-typography/60">{option.hint}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {answered && (
            <button
              type="button"
              onClick={() => setAnswers({ space: null, mood: null })}
              className="mt-6 text-sm font-medium text-primary-700 underline underline-offset-4 hover:text-primary-900"
            >
              Start again
            </button>
          )}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[2rem] bg-primary-50 p-5 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-700">
                  {!answered ? "Where most people start" : exact ? "Your matches" : "Closest matches"}
                </p>
                <p className="mt-1 text-sm text-typography/70" aria-live="polite">
                  {!answered
                    ? "Our favourites, until you choose."
                    : exact
                      ? `${products.length} ${products.length === 1 ? "bag fits" : "bags fit"} both answers.`
                      : "Nothing fits both yet, so here is what comes closest."}
                </p>
              </div>
              {answers.space && (
                <Link
                  href={shopHref({ space: answers.space, scent: null, sort: "best-selling" })}
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[5px] hover:decoration-primary-700"
                >
                  All bags for {answers.space === "home" ? "every room" : SPACE_LABELS[answers.space as Space].toLowerCase()}
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>

            {/* A sideways-scrolling row on phones, a grid from small tablets up. */}
            <ul className="-mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-x-4 sm:overflow-visible sm:px-0 sm:pb-0">
              {products.map((product) => (
                <li key={product.id} className="w-[72%] shrink-0 snap-start sm:w-auto">
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col items-start gap-3 border-t border-primary-700/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-typography/75">Want a second opinion? Ask our scent assistant.</p>
              <button
                type="button"
                onClick={() => openChat(answered ? `${question}. What would you suggest?` : undefined)}
                className="inline-flex items-center gap-2 rounded-full bg-typography px-5 py-2.5 text-sm font-semibold text-cream outline-none transition-colors hover:bg-primary-800 focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
              >
                <Sparkles aria-hidden="true" className="size-4 text-accent-300" />
                {answered ? "Ask about my answers" : "Ask the assistant"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
