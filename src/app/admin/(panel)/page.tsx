import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Plus, Truck } from "lucide-react";
import { Suspense } from "react";

import { DummyDataNote, PageHeader } from "@/components/admin/page-header";
import { StatusPill, StockText } from "@/components/admin/status-pill";
import { inView, money, orderTotals, shortOrderId } from "@/lib/admin/order-schema";
import { getSalesSince, listOrders } from "@/lib/admin/orders-store";
import { LOW_STOCK, shortId } from "@/lib/admin/product-schema";
import { listAdminProducts } from "@/lib/admin/products-store";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "./loading-panel";

export const metadata: Metadata = { title: "Overview" };

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

async function Overview() {
  const admin = await requireAdmin();
  const products = await listAdminProducts();

  const live = products.filter((p) => p.status === "active").length;
  const packs = products.flatMap((p) => p.packs.map((pack) => ({ product: p, pack })));
  const soldOut = packs.filter(({ pack }) => pack.stock === 0);
  const low = packs.filter(({ pack }) => pack.stock > 0 && pack.stock <= LOW_STOCK);
  const attention = [...soldOut, ...low].filter(({ product }) => product.status === "active");
  const missing = products.filter((p) => p.status === "active" && (!p.scentFamily || p.spaces.length === 0));

  const orders = await listOrders();
  const toShip = orders.filter((o) => inView(o, "to-ship"));
  const week = await getSalesSince(7);

  const stats = [
    { label: "To ship", value: String(toShip.length), note: toShip.length === 1 ? "order" : "orders", href: "/admin/orders?view=to-ship" },
    { label: "Sales, last 7 days", value: money(week.totalCents), note: `${week.orders} paid ${week.orders === 1 ? "order" : "orders"}`, href: "/admin/orders" },
    { label: "Live bags", value: String(live), note: `${products.length - live} in draft`, href: "/admin/products" },
    { label: "Sold out", value: String(soldOut.length), note: soldOut.length === 1 ? "pack" : "packs", href: null },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Good to see you`}
        description={<>Signed in as {admin.email}. Here is what needs you today.</>}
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
      <DummyDataNote subject="all" />

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="relative rounded-2xl border border-primary-700/10 bg-white p-5 transition has-[a:hover]:border-primary-700/30"
          >
            <dt className="text-xs font-medium text-typography/60">{s.label}</dt>
            <dd className="mt-2 flex flex-wrap items-baseline gap-x-2">
              {s.href ? (
                <Link
                  href={s.href}
                  className="text-2xl font-semibold tabular-nums text-typography after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-primary-700"
                >
                  {s.value}
                </Link>
              ) : (
                <span className="text-2xl font-semibold tabular-nums text-typography">{s.value}</span>
              )}
              <span className="text-xs text-typography/50">{s.note}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="attention-heading" className="rounded-2xl border border-primary-700/10 bg-white">
          <div className="flex items-center justify-between border-b border-primary-700/10 px-5 py-4">
            <h2 id="attention-heading" className="flex items-center gap-2 text-sm font-semibold text-typography">
              <AlertTriangle aria-hidden="true" className="size-4 text-[#9a6a1a]" />
              Needs restocking
            </h2>
            <span className="text-xs text-typography/50">{attention.length} packs</span>
          </div>
          {attention.length === 0 ? (
            <p className="px-5 py-8 text-sm text-typography/60">Every live pack is well stocked.</p>
          ) : (
            <ul className="divide-y divide-primary-700/10">
              {attention.map(({ product, pack }) => (
                <li key={pack.id}>
                  <Link
                    href={`/admin/products/${shortId(product.id)}`}
                    className="flex items-center justify-between gap-4 px-5 py-3 text-sm transition hover:bg-primary-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-700"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-typography">{product.title}</span>
                      <span className="block text-xs text-typography/55">{pack.title}</span>
                    </span>
                    <StockText stock={pack.stock} low={LOW_STOCK} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section aria-labelledby="ship-heading" className="rounded-2xl border border-primary-700/10 bg-white">
            <div className="flex items-center justify-between border-b border-primary-700/10 px-5 py-4">
              <h2 id="ship-heading" className="flex items-center gap-2 text-sm font-semibold text-typography">
                <Truck aria-hidden="true" className="size-4 text-primary-700" />
                Waiting to ship
              </h2>
              <Link href="/admin/orders?view=to-ship" className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:underline">
                All orders <ArrowRight aria-hidden="true" className="size-3" />
              </Link>
            </div>
            {toShip.length === 0 ? (
              <p className="px-5 py-6 text-sm text-typography/60">Every paid order has shipped.</p>
            ) : (
              <ul className="divide-y divide-primary-700/10">
                {toShip.slice(0, 5).map((o) => (
                  <li key={o.id}>
                    <Link
                      href={`/admin/orders/${shortOrderId(o.id)}`}
                      className="flex items-center justify-between gap-3 px-5 py-3 text-sm transition hover:bg-primary-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-700"
                    >
                      <span className="min-w-0">
                        <span className="font-semibold tabular-nums text-typography">{o.name}</span>
                        <span className="ml-2 truncate text-typography/60">{o.customer.name}</span>
                      </span>
                      <span className="shrink-0 font-medium tabular-nums text-typography">{money(orderTotals(o).total)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="recent-heading" className="rounded-2xl border border-primary-700/10 bg-white">
            <div className="flex items-center justify-between border-b border-primary-700/10 px-5 py-4">
              <h2 id="recent-heading" className="text-sm font-semibold text-typography">
                Recently updated
              </h2>
              <Link href="/admin/products" className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:underline">
                All products <ArrowRight aria-hidden="true" className="size-3" />
              </Link>
            </div>
            <ul className="divide-y divide-primary-700/10">
              {products.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/admin/products/${shortId(p.id)}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-sm transition hover:bg-primary-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-700"
                  >
                    <span className="truncate font-medium text-typography">{p.title}</span>
                    <span className="flex shrink-0 items-center gap-3">
                      <StatusPill status={p.status} />
                      <time dateTime={p.updatedAt} className="w-12 text-right text-xs text-typography/50">
                        {dateFormat.format(new Date(p.updatedAt))}
                      </time>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {missing.length > 0 && (
            <section className="rounded-2xl border border-primary-700/10 bg-white px-5 py-4">
              <h2 className="text-sm font-semibold text-typography">Missing fragrance details</h2>
              <p className="mt-1 text-xs text-typography/60">
                Without a family and spaces, these live bags don&apos;t show in the scent finder or filters.
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {missing.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/products/${shortId(p.id)}`} className="rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-typography hover:bg-primary-200">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

        </div>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<LoadingPanel />}>
      <Overview />
    </Suspense>
  );
}
