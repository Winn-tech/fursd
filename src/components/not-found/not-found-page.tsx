import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { EmptyHanger } from "./empty-hanger";

const HELP = [
  { href: "/discover#finder", label: "Find your scent" },
  { href: "/journal", label: "Read the Journal" },
  { href: "/contact", label: "Contact us" },
];

/** What visitors see when a page, product or story doesn't exist. */
export function NotFoundPage() {
  return (
    <main className="relative isolate flex-1 overflow-hidden bg-cream pb-20 lg:pb-28">
      <div aria-hidden="true" className="linen-texture absolute inset-0 -z-10" />
      <EmptyHanger />
      <div className="mx-auto max-w-2xl px-6 pt-40 text-center">
        <h1 className="text-balance text-4xl font-extralight leading-[1.05] tracking-[-0.04em] text-typography sm:text-5xl">
          There’s nothing <span className="font-semibold">hanging here</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed text-typography/80">
          We can’t find this page. It may have moved, or there may be a typo in the address.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/shop"
            className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-primary-700 px-7 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700"
          >
            Shop fragrance bags
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-primary-700/40 px-7 py-3.5 text-sm font-semibold text-primary-800 transition-colors hover:border-primary-700 hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700"
          >
            Go to the homepage
          </Link>
        </div>
        <nav aria-label="More places to go" className="mt-10">
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-1">
            {HELP.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-block py-2 text-sm font-medium text-primary-800 underline decoration-primary-400 underline-offset-[6px] transition-colors hover:decoration-primary-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
