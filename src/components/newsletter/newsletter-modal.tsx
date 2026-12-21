"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Sachet } from "@/components/product/sachet";

import { NewsletterForm } from "./newsletter-form";

const DISMISSED_KEY = "fursd-newsletter-dismissed";
const SUBSCRIBED_KEY = "fursd-newsletter-subscribed";
/** After closing it, a visitor is not asked again for this long. */
const ASK_AGAIN_AFTER_MS = 30 * 24 * 60 * 60 * 1000;

function shouldAsk() {
  try {
    if (localStorage.getItem(SUBSCRIBED_KEY)) return false;
    const dismissed = Number(localStorage.getItem(DISMISSED_KEY));
    return !dismissed || Date.now() - dismissed > ASK_AGAIN_AFTER_MS;
  } catch {
    // Storage blocked (private mode, strict settings): never nag.
    return false;
  }
}

function remember(key: string) {
  try {
    localStorage.setItem(key, String(Date.now()));
  } catch {
    // Nothing to do: without storage the pop-up simply won't be remembered.
  }
}

type Props = {
  /** How far down the page (0–1) a visitor scrolls before it opens. */
  openAt?: number;
};

/**
 * The newsletter invitation that appears once a visitor has scrolled part of
 * the way down the page. Closing it (button, Escape or a click outside) keeps
 * it away for 30 days; joining keeps it away for good.
 */
export function NewsletterModal({ openAt = 0.5 }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Open after enough scrolling, once per visit.
  useEffect(() => {
    if (!shouldAsk()) return;

    function check() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0 || window.scrollY / scrollable < openAt) return;
      // Don't interrupt someone who is typing in a form on the page.
      if (document.activeElement instanceof HTMLInputElement) return;
      window.removeEventListener("scroll", check);
      setOpen(true);
    }

    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [openAt]);

  // Show as a modal: focus stays inside, and the page behind can't scroll.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>("input[type=email]")?.focus();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);

  const close = useCallback(() => {
    remember(DISMISSED_KEY);
    dialogRef.current?.close();
    setOpen(false);
  }, []);

  const subscribed = useCallback(() => remember(SUBSCRIBED_KEY), []);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="newsletter-modal-title"
      aria-describedby="newsletter-modal-text"
      // Escape key
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="newsletter-dialog m-auto w-[calc(100%-2rem)] max-w-3xl overflow-visible bg-transparent p-0 backdrop:bg-primary-950/45 backdrop:backdrop-blur-[3px]"
    >
      <div className="relative grid overflow-hidden rounded-[2rem] bg-cream shadow-[0_40px_80px_-30px_rgb(31_22_12/0.6)] sm:grid-cols-[0.85fr_1.15fr]">
        {/* Bag hanging in a dark arch */}
        <div aria-hidden="true" className="luxe-backdrop relative hidden min-h-[27rem] overflow-hidden sm:block">
          <div className="luxe-grain absolute inset-0" />
          <div className="absolute inset-x-8 top-10 bottom-0 rounded-t-full border border-accent-400/25" />
          <div className="absolute left-1/2 top-0 w-[46%] -translate-x-1/2">
            <div className="sachet-sway">
              <Sachet className="h-auto w-full drop-shadow-[0_24px_30px_rgb(0_0_0/0.45)]" />
            </div>
          </div>
          <p className="absolute inset-x-0 bottom-8 text-center text-[10px] font-semibold uppercase tracking-[0.34em] text-accent-300">
            Naturally scented
          </p>
        </div>

        <div className="relative px-6 pb-8 pt-10 sm:px-10 sm:py-12">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-typography/60 transition-colors hover:bg-primary-100 hover:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            <X size={18} aria-hidden="true" />
          </button>

          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-primary-700">
            <span aria-hidden="true" className="h-px w-8 bg-primary-700" />
            The FURSD letter
          </p>
          <h2
            id="newsletter-modal-title"
            className="mt-5 max-w-sm text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-[2.1rem]"
          >
            A little freshness for <span className="font-semibold">your inbox</span>
          </h2>
          <p id="newsletter-modal-text" className="mt-4 max-w-sm text-sm leading-relaxed text-typography/75">
            New scents before anyone else, seasonal guides for every room and quiet notes from the studio.
          </p>

          <div className="mt-7">
            <NewsletterForm tone="light" onSubscribed={subscribed} />
          </div>

          <p className="mt-5 text-[11px] text-typography/55">
            Unsubscribe anytime.{" "}
            <button
              type="button"
              onClick={close}
              className="underline decoration-primary-300 underline-offset-2 hover:text-typography"
            >
              No thanks
            </button>
          </p>
        </div>
      </div>
    </dialog>
  );
}
