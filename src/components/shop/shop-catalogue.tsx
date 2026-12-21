import Link from "next/link";
import { X } from "lucide-react";

import {
  applyShopQuery,
  facetCounts,
  isFiltered,
  parseShopQuery,
  shopHref,
  type ShopQuery,
} from "@/lib/shop/filters";
import { getCatalogue } from "@/lib/shopify/client";
import { SPACE_LABELS } from "@/lib/shopify/schema";

import { ShopEmpty } from "./shop-empty";
import { ShopGrid } from "./shop-grid";
import { ShopSpaces } from "./shop-spaces";
import { ShopToolbar } from "./shop-toolbar";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * The catalogue: space filter, scent filter and sort, then the bags. It reads
 * the URL, so it renders per request inside a Suspense boundary while the
 * rest of the page is prerendered.
 */
export async function ShopCatalogue({ searchParams }: Props) {
  const query = parseShopQuery(await searchParams);
  const catalogue = await getCatalogue();

  if (catalogue === null) return <ShopEmpty reason="unavailable" />;
  if (catalogue.length === 0) return <ShopEmpty reason="empty" />;

  const products = applyShopQuery(catalogue, query);
  const counts = facetCounts(catalogue, query);

  return (
    <>
      <ShopSpaces query={query} counts={counts.spaces} total={counts.allSpaces} />
      <div className="mt-8">
        <ShopToolbar query={query} counts={counts.scents} total={counts.allScents} />
      </div>

      <section aria-labelledby="results-heading" className="mt-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 id="results-heading" className="text-sm text-typography/75" aria-live="polite">
            <span className="font-semibold text-typography">{products.length}</span>{" "}
            {resultsLabel(products.length, query)}
          </h2>
          {isFiltered(query) && <ActiveFilters query={query} />}
        </div>

        {products.length > 0 ? (
          <ShopGrid products={products} />
        ) : (
          <ShopEmpty
            reason={query.scent ? "no-scent-match" : "no-space-match"}
            clearHref={shopHref(query, query.scent ? { scent: null } : { space: null })}
          />
        )}
      </section>
    </>
  );
}

function resultsLabel(count: number, query: ShopQuery) {
  const noun = count === 1 ? "fragrance bag" : "fragrance bags";
  const parts = [noun];
  if (query.scent) parts.unshift(query.scent.toLowerCase());
  if (query.space) parts.push(query.space === "home" ? "for every room" : `for ${query.space}`);
  return parts.join(" ");
}

/** The chosen filters as removable pills, plus a way to clear them all. */
function ActiveFilters({ query }: { query: ShopQuery }) {
  const pills = [
    query.space && { label: SPACE_LABELS[query.space], href: shopHref(query, { space: null }) },
    query.scent && { label: query.scent, href: shopHref(query, { scent: null }) },
  ].filter((pill) => !!pill);

  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {pills.map((pill) => (
        <li key={pill.label}>
          <Link
            href={pill.href}
            scroll={false}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 py-1.5 pl-3.5 pr-2.5 text-sm font-medium text-typography outline-none transition-colors hover:bg-primary-200 focus-visible:ring-2 focus-visible:ring-primary-700"
          >
            {pill.label}
            <X aria-hidden="true" className="size-3.5" />
            <span className="sr-only">, remove filter</span>
          </Link>
        </li>
      ))}
      {pills.length > 1 && (
        <li>
          <Link
            href={shopHref(query, { space: null, scent: null })}
            scroll={false}
            className="text-sm font-medium text-primary-700 underline-offset-4 hover:underline"
          >
            Clear all
          </Link>
        </li>
      )}
    </ul>
  );
}
