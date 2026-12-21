import Link from "next/link";

import { SITE } from "@/lib/site";

/**
 * Monogram + wordmark. A placeholder until FURSD's logo artwork is supplied;
 * swap the monogram span for <Image src="/logo/..." /> when it is.
 */
export function BrandMark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <Link
      href="/"
      aria-label={`${SITE.name} home`}
      className="group inline-flex items-center gap-3"
    >
      <span
        aria-hidden="true"
        className={`flex h-11 w-11 items-center justify-center rounded-full font-display text-xl font-semibold italic leading-none transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 ${
          light
            ? "bg-accent-400 text-primary-950"
            : "bg-primary-700 text-primary-200"
        }`}
      >
        F
      </span>
      <span
        className={`font-display text-xl font-semibold tracking-[0.3em] ${
          light ? "text-white" : "text-primary-950"
        }`}
      >
        {SITE.name}
      </span>
    </Link>
  );
}
