"use client";

import Form from "next/form";
import { ChevronDown } from "lucide-react";
import { useId } from "react";

import { SORT_LABELS, SORTS, type ShopQuery } from "@/lib/shop/filters";

/**
 * Sort menu. It is a plain GET form, so it works before JavaScript loads
 * (with the Apply button); once it has, a change applies straight away.
 */
export function ShopSort({ query }: { query: ShopQuery }) {
  const id = useId();

  return (
    <Form action="/shop" scroll={false} className="flex items-center gap-3">
      {query.space && <input type="hidden" name="space" value={query.space} />}
      {query.scent && <input type="hidden" name="scent" value={query.scent.toLowerCase()} />}
      <label htmlFor={id} className="text-sm text-typography/70">
        Sort by
      </label>
      <span className="relative">
        <select
          id={id}
          name="sort"
          value={query.sort}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className="appearance-none rounded-full border border-primary-700/25 bg-white py-2 pl-4 pr-10 text-sm font-medium text-typography outline-none transition-colors hover:border-primary-700/60 focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-primary-700"
        />
      </span>
      <noscript>
        <button
          type="submit"
          className="rounded-full bg-typography px-4 py-2 text-sm font-semibold text-cream"
        >
          Apply
        </button>
      </noscript>
    </Form>
  );
}
