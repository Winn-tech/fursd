import Link from "next/link";

import { Sachet } from "@/components/product/sachet";

type Reason = "no-scent-match" | "no-space-match" | "empty" | "unavailable";

type Props = {
  reason: Reason;
  /** Link that widens the search, for the two filtered reasons. */
  clearHref?: string;
};

const COPY: Record<Reason, { title: string; text: string; action?: string }> = {
  "no-scent-match": {
    title: "No bags match both filters",
    text: "Try another scent for this space, or see every bag made for it.",
    action: "Clear scent filter",
  },
  "no-space-match": {
    title: "No bags for this space yet",
    text: "New scents arrive often. In the meantime, browse the whole collection.",
    action: "See every bag",
  },
  empty: {
    title: "New scents are on their way",
    text: "The collection is being prepared. Please check back soon.",
  },
  unavailable: {
    title: "The collection didn't load",
    text: "Something went wrong on our side. Please refresh the page in a moment.",
  },
};

/** Shown in place of the grid when there are no bags to show, and why. */
export function ShopEmpty({ reason, clearHref }: Props) {
  const { title, text, action } = COPY[reason];

  return (
    <div className="flex flex-col items-center rounded-[1.75rem] bg-primary-50 px-6 py-16 text-center">
      <div aria-hidden="true" className="w-20 opacity-80">
        <Sachet className="h-auto w-full" />
      </div>
      <h2 className="mt-6 text-xl font-semibold tracking-[-0.01em] text-typography">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-typography/70">{text}</p>
      {action && clearHref && (
        <Link
          href={clearHref}
          scroll={false}
          className="mt-6 rounded-full bg-typography px-5 py-2.5 text-sm font-semibold text-cream outline-none transition-colors hover:bg-primary-800 focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
        >
          {action}
        </Link>
      )}
    </div>
  );
}
