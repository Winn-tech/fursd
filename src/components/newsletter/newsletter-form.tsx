"use client";

import { ArrowRight, Check } from "lucide-react";
import { useActionState, useEffect, useId } from "react";

import { subscribeToNewsletter, type NewsletterState } from "./actions";

const initialState: NewsletterState = { status: "idle" };

const TONES = {
  /** On dark backgrounds, e.g. the footer. */
  dark: {
    field:
      "border-white/15 bg-white/5 focus-within:border-accent-300/60 focus-within:bg-white/10",
    input: "text-white placeholder:text-white/40",
    button: "bg-accent-400 text-primary-950 hover:bg-accent-300",
    done: "border-accent-300/30 bg-white/5 text-white/85",
    tick: "bg-accent-400 text-primary-950",
    error: "text-accent-200",
  },
  /** On cream, sand or white. */
  light: {
    field:
      "border-primary-700/20 bg-white focus-within:border-primary-700/60",
    input: "text-typography placeholder:text-typography/40",
    button: "bg-typography text-cream hover:bg-primary-800",
    done: "border-primary-700/20 bg-white text-typography",
    tick: "bg-primary-700 text-cream",
    error: "text-red-800",
  },
} as const;

type Props = {
  tone?: keyof typeof TONES;
  /** Called once when someone joins, e.g. so the pop-up stops appearing. */
  onSubscribed?: () => void;
};

/** The newsletter sign-up used in the footer, on the homepage and in the pop-up. */
export function NewsletterForm({ tone = "dark", onSubscribed }: Props) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, initialState);
  const id = useId();
  const emailId = `${id}-email`;
  const errorId = `${id}-error`;
  const t = TONES[tone];

  useEffect(() => {
    if (state.status === "success") onSubscribed?.();
  }, [state.status, onSubscribed]);

  if (state.status === "success") {
    return (
      <div
        role="status"
        className={`flex items-center gap-3 rounded-full border px-5 py-3.5 text-sm ${t.done}`}
      >
        <span className={`flex size-7 items-center justify-center rounded-full ${t.tick}`}>
          <Check size={15} aria-hidden="true" />
        </span>
        You&apos;re on the list. Welcome in.
      </div>
    );
  }

  return (
    <form action={action}>
      <label htmlFor={emailId} className="sr-only">
        Email address
      </label>
      {/* Honeypot: hidden from people, often filled in by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div
        className={`flex flex-col gap-2 rounded-[1.75rem] border p-1.5 transition-colors sm:flex-row sm:items-center sm:rounded-full ${t.field}`}
      >
        <input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.email}
          placeholder="you@email.com"
          aria-invalid={state.status === "error" || undefined}
          aria-describedby={state.status === "error" ? errorId : undefined}
          className={`min-w-0 flex-1 bg-transparent px-4 py-2.5 text-sm focus:outline-none ${t.input}`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`group flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold transition-colors disabled:opacity-60 ${t.button}`}
        >
          {pending ? "Joining…" : "Join the list"}
          <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      {state.status === "error" && (
        <p id={errorId} role="alert" className={`mt-3 px-4 text-xs ${t.error}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
