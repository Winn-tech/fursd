"use client";

import { ArrowUp, Sparkles } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";

import { ScentWisps } from "@/components/home/hero/scent-wisps";
import { Sachet } from "@/components/product/sachet";
import { openChat } from "@/lib/chat/open-chat";

const EXAMPLES = [
  "My wardrobe smells a little stale…",
  "Something fresh for my car",
  "A gift for someone who loves florals",
  "Which bag suits a small drawer?",
];

const TRY = ["Something fresh for my car", "Help me choose a gift", "What does Woody smell like?"];

const FEATURES = [
  { title: "Knows every bag", text: "Every scent, note and pack size in the collection." },
  { title: "Thinks in spaces", text: "Closets, drawers, dressers, cars and every room." },
  { title: "Shows, not just tells", text: "Suggestions arrive as bags you can open and shop." },
];

/**
 * Introduces the scent assistant with a question box right on the page.
 * Asking opens the chat panel with the question already sent.
 */
export function AskAssistant() {
  const [question, setQuestion] = useState("");
  const [example, setExample] = useState(0);
  const inputId = useId();

  // The placeholder cycles through example questions.
  useEffect(() => {
    const timer = window.setInterval(() => setExample((i) => (i + 1) % EXAMPLES.length), 3500);
    return () => window.clearInterval(timer);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    openChat(text || undefined);
    setQuestion("");
  }

  return (
    <section aria-labelledby="assistant-heading" className="relative isolate overflow-hidden bg-cream py-20 lg:py-28">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      {/* A soft glow behind the question box. */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(197_170_131/0.32),transparent_65%)]"
      />

      <div className="mx-auto max-w-3xl px-6 text-center">
        <div aria-hidden="true" className="relative mx-auto h-44 w-36">
          <ScentWisps className="absolute -top-3 left-1/2 w-52 -translate-x-1/2" />
          <div className="sachet-sway absolute bottom-0 left-1/2 w-24 -translate-x-1/2">
            <Sachet className="h-auto w-full drop-shadow-[0_14px_18px_rgb(48_37_28/0.18)]" />
          </div>
        </div>

        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-primary-700 ring-1 ring-primary-700/10">
          <Sparkles aria-hidden="true" className="size-3.5" />
          Scent assistant
        </p>
        <h2
          id="assistant-heading"
          className="mt-5 text-3xl font-light leading-[1.12] tracking-[-0.03em] text-typography sm:text-4xl"
        >
          Describe your space. <span className="font-semibold">We&apos;ll find its scent.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-typography/75">
          Ask in your own words, as you would ask a friend who knows scent. Our assistant suggests the
          bags that suit your space and the scents you love.
        </p>

        <form onSubmit={handleSubmit} className="mx-auto mt-9 max-w-2xl">
          <label htmlFor={inputId} className="sr-only">
            Ask the scent assistant
          </label>
          <div className="flex items-center gap-2 rounded-full bg-white p-2 pl-5 shadow-[0_24px_50px_-24px_rgb(48_37_28/0.45)] ring-1 ring-primary-700/15 transition focus-within:ring-2 focus-within:ring-primary-700">
            <Sparkles aria-hidden="true" className="size-5 shrink-0 text-accent-500" />
            <input
              id={inputId}
              type="text"
              value={question}
              maxLength={500}
              autoComplete="off"
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={EXAMPLES[example]}
              className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-typography placeholder:text-typography/45 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-typography px-4 py-3 text-sm font-semibold text-cream outline-none transition-colors hover:bg-primary-800 focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 sm:px-5"
            >
              <span className="hidden sm:inline">Ask</span>
              <ArrowUp aria-hidden="true" className="size-4" />
              <span className="sr-only sm:hidden">Ask</span>
            </button>
          </div>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-typography/50">Try</span>
          {TRY.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => openChat(prompt)}
              className="rounded-full border border-primary-700/20 bg-white/60 px-3.5 py-1.5 text-sm text-typography outline-none transition-colors hover:border-primary-700 hover:bg-white focus-visible:ring-2 focus-visible:ring-primary-700"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      <ul className="mx-auto mt-16 grid max-w-5xl gap-8 px-6 sm:grid-cols-3 sm:gap-0 lg:px-10">
        {FEATURES.map((feature, i) => (
          <li
            key={feature.title}
            className={`text-center sm:px-8 ${i > 0 ? "sm:border-l sm:border-primary-700/15" : ""}`}
          >
            <p className="text-xs font-semibold tabular-nums text-primary-600">0{i + 1}</p>
            <h3 className="mt-2 text-base font-semibold text-typography">{feature.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-typography/65">{feature.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
