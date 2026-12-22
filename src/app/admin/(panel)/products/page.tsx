import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Suspense } from "react";

import { DummyDataNote, PageHeader } from "@/components/admin/page-header";
import { StatusPill, StockText } from "@/components/admin/status-pill";
import { Sachet } from "@/components/product/sachet";
import { scentTone } from "@/components/product/scent-tones";
import { formatMoney } from "@/lib/format";
import { LOW_STOCK, PRODUCT_STATUSES, STATUS_LABELS, shortId } from "@/lib/admin/product-schema";
import { listAdminProducts } from "@/lib/admin/products-store";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../loading-panel";

export const metadata: Metadata = { title: "Products" };

type Status = (typeof PRODUCT_STATUSES)[number];

async function ProductList({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const status = PRODUCT_STATUSES.includes(params.status as Status) ? (params.status as Status) : null;

  const all = await listAdminProducts();
  const needle = q.toLowerCase();
  const products = all.filter(
    (p) =>
      (!status || p.status === status) &&
      (!needle ||
        p.title.toLowerCase().includes(needle) ||
        p.notes.some((n) => n.toLowerCase().includes(needle)) ||
        (p.scentFamily ?? "").toLowerCase().includes(needle)),
  );

  const tabs: { label: string; value: Status | null; count: number }[] = [
    { label: "All", value: null, count: all.length },
    ...PRODUCT_STATUSES.map((s) => ({ label: STATUS_LABELS[s], value: s, count: all.filter((p) => p.status === s).length })),
  ];
  const tabHref = (value: Status | null) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (value) sp.set("status", value);
    const qs = sp.toString();
    return `/admin/products${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Fragrance bags, their packs, prices and stock."
        actions={
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-typography px-3.5 py-2 text-sm font-semibold text-cream transition hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            <Plus aria-hidden="true" className="size-4" />
            New bag
          </Link>
        }
      />
      <DummyDataNote />

      <div className="rounded-2xl border border-primary-700/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-primary-700/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Filter by status" className="flex gap-1">
            {tabs.map((t) => (
              <Link
                key={t.label}
                href={tabHref(t.value)}
                aria-current={t.value === status ? "page" : undefined}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-typography/65 transition hover:bg-primary-50 hover:text-typography aria-[current=page]:bg-primary-100 aria-[current=page]:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
              >
                {t.label} <span className="text-typography/45 tabular-nums">{t.count}</span>
              </Link>
            ))}
          </nav>
          <Form action="/admin/products" role="search" className="relative sm:w-72">
            {status && <input type="hidden" name="status" value={status} />}
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-typography/40" />
            <input
              id="product-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search by name, note or family"
              className="w-full rounded-lg border border-primary-700/15 bg-primary-50/50 py-2 pr-3 pl-9 text-sm text-typography outline-none placeholder:text-typography/40 focus:border-primary-700 focus:bg-white focus:ring-2 focus:ring-primary-700/15"
            />
          </Form>
        </div>

        <p aria-live="polite" className="sr-only">
          {products.length} {products.length === 1 ? "product" : "products"} shown
        </p>

        {products.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-medium text-typography">No bags match {q ? `“${q}”` : "this filter"}.</p>
            <Link href="/admin/products" className="mt-2 inline-block text-sm font-medium text-primary-700 hover:underline">
              Clear filters
            </Link>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="hidden text-xs font-medium text-typography/55 md:table-header-group">
              <tr className="border-b border-primary-700/10">
                <th scope="col" className="px-5 py-2.5 font-medium">Bag</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Packs</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Stock</th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-700/10">
              {products.map((p) => {
                const stock = p.packs.reduce((sum, pack) => sum + pack.stock, 0);
                const lowest = Math.min(...p.packs.map((pack) => pack.stock));
                const prices = p.packs.map((pack) => Number(pack.price));
                const min = Math.min(...prices);
                const tone = scentTone(p.scentFamily);
                return (
                  <tr key={p.id} className="relative flex flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 transition hover:bg-primary-50 md:table-row md:p-0">
                    <td className="w-full md:w-auto md:px-5 md:py-3">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg"
                          style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
                        >
                          <Sachet className="h-9 w-auto" />
                        </span>
                        <span className="min-w-0">
                          <Link
                            href={`/admin/products/${shortId(p.id)}`}
                            className="block truncate font-medium text-typography after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary-700"
                          >
                            {p.title}
                          </Link>
                          <span className="block truncate text-xs text-typography/55">
                            {[p.scentFamily, ...p.notes.slice(0, 2)].filter(Boolean).join(" · ") || "No fragrance details"}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="md:px-3 md:py-3">
                      <StatusPill status={p.status} />
                    </td>
                    <td className="text-xs text-typography/65 md:px-3 md:py-3 md:text-sm">
                      {p.packs.length} {p.packs.length === 1 ? "pack" : "packs"}
                    </td>
                    <td className="text-xs md:px-3 md:py-3 md:text-sm">
                      {lowest <= LOW_STOCK ? (
                        <StockText stock={lowest} low={LOW_STOCK} />
                      ) : (
                        <span className="tabular-nums text-typography/80">{stock} in stock</span>
                      )}
                    </td>
                    <td className="ml-auto text-sm font-medium tabular-nums text-typography md:px-5 md:py-3 md:text-right">
                      {prices.length > 1 && new Set(prices).size > 1 ? "From " : ""}
                      {formatMoney({ amount: String(min), currencyCode: "USD" })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <Suspense fallback={<LoadingPanel />}>
      <ProductList searchParams={searchParams} />
    </Suspense>
  );
}
