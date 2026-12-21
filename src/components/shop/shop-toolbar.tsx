import Link from "next/link";

import { scentTone } from "@/components/product/scent-tones";
import { shopHref, type ShopQuery } from "@/lib/shop/filters";
import { SCENT_FAMILIES, type ScentFamily } from "@/lib/shopify/schema";

import { ShopSort } from "./shop-sort";

type Props = {
  query: ShopQuery;
  counts: Record<ScentFamily, number>;
  total: number;
};

const chip =
  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2";

/**
 * The second filter, by scent family, and the sort menu. A family with no
 * bags for the chosen space is shown but can't be picked.
 */
export function ShopToolbar({ query, counts, total }: Props) {
  return (
    <div className="flex flex-col gap-5 border-y border-primary-700/15 py-5 lg:flex-row lg:items-center lg:justify-between">
      <nav aria-label="Filter by scent family" className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary-700">Scent</span>
        <Link
          href={shopHref(query, { scent: null })}
          scroll={false}
          aria-current={query.scent === null ? "page" : undefined}
          className={`${chip} ${query.scent === null ? "border-typography bg-typography text-cream" : "border-primary-700/20 text-typography hover:border-primary-700/60"}`}
        >
          All <span className="opacity-60">{total}</span>
        </Link>
        {SCENT_FAMILIES.map((family) => {
          const selected = query.scent === family;
          const count = counts[family];
          const dot = (
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full ring-1 ring-primary-700/25"
              style={{ backgroundColor: scentTone(family).to }}
            />
          );

          if (count === 0 && !selected) {
            return (
              <span
                key={family}
                aria-disabled="true"
                className={`${chip} cursor-default border-dashed border-primary-700/20 text-typography/40`}
              >
                {dot}
                {family}
                <span className="sr-only">, no bags for this space</span>
              </span>
            );
          }

          return (
            <Link
              key={family}
              href={shopHref(query, { scent: selected ? null : family })}
              scroll={false}
              aria-current={selected ? "page" : undefined}
              className={`${chip} ${selected ? "border-typography bg-typography text-cream" : "border-primary-700/20 text-typography hover:border-primary-700/60"}`}
            >
              {dot}
              {family} <span className="opacity-60">{count}</span>
            </Link>
          );
        })}
      </nav>
      <ShopSort query={query} />
    </div>
  );
}
