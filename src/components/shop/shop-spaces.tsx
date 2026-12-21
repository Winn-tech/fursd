import Link from "next/link";

import { SpaceScene } from "@/components/home/spaces/space-scenes";
import { shopHref, type ShopQuery } from "@/lib/shop/filters";
import { SPACE_LABELS, SPACES, type Space } from "@/lib/shopify/schema";

type Props = {
  query: ShopQuery;
  counts: Record<Space, number>;
  total: number;
};

const option =
  "group flex h-full flex-col items-center rounded-[1.25rem] border px-2 pb-3 pt-2 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2";
const idle = "border-primary-700/15 bg-white text-typography hover:border-primary-700/50";
const active = "border-primary-700 bg-primary-700 text-cream";

/**
 * The first filter: where the bag will live. Each option is a link with a
 * small drawing of the space and how many bags suit it.
 */
export function ShopSpaces({ query, counts, total }: Props) {
  return (
    <nav aria-label="Shop by space">
      <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
        <li>
          <Link
            href={shopHref(query, { space: null })}
            scroll={false}
            aria-current={query.space === null ? "page" : undefined}
            className={`${option} ${query.space === null ? active : idle}`}
          >
            <span aria-hidden="true" className="grid h-16 w-full place-items-center sm:h-20">
              <span className="grid size-11 place-items-center rounded-full border border-current/40 text-[11px] font-semibold uppercase tracking-[0.16em] opacity-80">
                All
              </span>
            </span>
            <span className="text-sm font-semibold">All spaces</span>
            <span className="text-xs opacity-70">
              {total}
              <span className="sr-only"> {total === 1 ? "bag" : "bags"}</span>
            </span>
          </Link>
        </li>
        {SPACES.map((space) => {
          const selected = query.space === space;
          const count = counts[space];
          return (
            <li key={space}>
              <Link
                href={shopHref(query, { space })}
                scroll={false}
                aria-current={selected ? "page" : undefined}
                className={`${option} ${selected ? active : idle} ${count === 0 && !selected ? "opacity-55" : ""}`}
              >
                <span aria-hidden="true" className="relative block h-16 w-full sm:h-20">
                  <SpaceScene
                    space={space}
                    className={`absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105 ${selected ? "text-cream/85" : "text-primary-700/75"}`}
                  />
                </span>
                <span className="text-sm font-semibold">{SPACE_LABELS[space]}</span>
                <span className="text-xs opacity-70">
                  {count}
                  <span className="sr-only"> {count === 1 ? "bag" : "bags"}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
