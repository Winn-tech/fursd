import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { SITE } from "@/lib/site";

/** The FURSD logo, linking home. Bronze, or cream for dark backgrounds. */
export function BrandMark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <Link
      href="/"
      aria-label={`${SITE.name} home`}
      className={`inline-flex h-11 shrink-0 items-center rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 ${
        light
          ? "text-cream hover:text-accent-300 focus-visible:outline-accent-300"
          : "text-primary-700 hover:text-primary-900 focus-visible:outline-primary-700"
      }`}
    >
      <Wordmark className="h-5 w-auto lg:h-[1.375rem]" />
    </Link>
  );
}
