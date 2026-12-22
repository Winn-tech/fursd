import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Suspense } from "react";

import { FulfillmentPill, PaymentPill } from "@/components/admin/order-pills";
import { DummyDataNote, PageHeader } from "@/components/admin/page-header";
import {
  inView,
  itemCount,
  money,
  ORDER_VIEWS,
  orderTotals,
  shortOrderId,
  VIEW_LABELS,
  type OrderView,
} from "@/lib/admin/order-schema";
import { listOrders } from "@/lib/admin/orders-store";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../loading-panel";

export const metadata: Metadata = { title: "Orders" };

const PAGE_SIZE = 15;
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function href(view: OrderView, q: string, page = 1) {
  const sp = new URLSearchParams();
  if (view !== "all") sp.set("view", view);
  if (q) sp.set("q", q);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return `/admin/orders${qs ? `?${qs}` : ""}`;
}

async function OrderList({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  await requireAdmin();
  const params = await searchParams;
  const view = ORDER_VIEWS.includes(params.view as OrderView) ? (params.view as OrderView) : "all";
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const requested = Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1);

  const all = await listOrders();
  const needle = q.toLowerCase().replace(/^#/, "");
  const matches = all.filter(
    (o) =>
      inView(o, view) &&
      (!needle ||
        o.name.slice(1).includes(needle) ||
        o.customer.name.toLowerCase().includes(needle) ||
        o.customer.email.toLowerCase().includes(needle)),
  );
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(requested, pages);
  const shown = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const toShip = all.filter((o) => inView(o, "to-ship")).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description={toShip > 0 ? `${toShip} ${toShip === 1 ? "order is" : "orders are"} waiting to ship.` : "Everything paid has shipped."}
      />
      <DummyDataNote subject="orders" />

      <div className="rounded-2xl border border-primary-700/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-primary-700/10 p-3 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Filter orders" className="flex gap-1 overflow-x-auto">
            {ORDER_VIEWS.map((v) => {
              const count = all.filter((o) => inView(o, v)).length;
              return (
                <Link
                  key={v}
                  href={href(v, q)}
                  aria-current={v === view ? "page" : undefined}
                  className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-typography/65 transition hover:bg-primary-50 hover:text-typography aria-[current=page]:bg-primary-100 aria-[current=page]:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
                >
                  {VIEW_LABELS[v]} <span className="tabular-nums text-typography/45">{count}</span>
                </Link>
              );
            })}
          </nav>
          <Form action="/admin/orders" role="search" className="relative lg:w-72">
            {view !== "all" && <input type="hidden" name="view" value={view} />}
            <label htmlFor="order-search" className="sr-only">
              Search orders
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-typography/40" />
            <input
              id="order-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Order number, name or email"
              className="w-full rounded-lg border border-primary-700/15 bg-primary-50/50 py-2 pr-3 pl-9 text-sm text-typography outline-none placeholder:text-typography/40 focus:border-primary-700 focus:bg-white focus:ring-2 focus:ring-primary-700/15"
            />
          </Form>
        </div>

        <p aria-live="polite" className="sr-only">
          {matches.length} {matches.length === 1 ? "order" : "orders"} found
        </p>

        {shown.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-medium text-typography">
              {q ? `No orders match “${q}”.` : view === "to-ship" ? "Nothing to ship. Nicely done." : "No orders here yet."}
            </p>
            {(q || view !== "all") && (
              <Link href="/admin/orders" className="mt-2 inline-block text-sm font-medium text-primary-700 hover:underline">
                Show all orders
              </Link>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="hidden text-xs text-typography/55 md:table-header-group">
              <tr className="border-b border-primary-700/10">
                <th scope="col" className="px-5 py-2.5 font-medium">Order</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Date</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Customer</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Payment</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Shipping</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Items</th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-700/10">
              {shown.map((o) => {
                const items = itemCount(o);
                return (
                  <tr key={o.id} className="relative grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 px-5 py-3 transition hover:bg-primary-50 md:table-row md:p-0">
                    <td className="md:px-5 md:py-3">
                      <Link
                        href={`/admin/orders/${shortOrderId(o.id)}`}
                        className="font-semibold tabular-nums text-typography after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary-700"
                      >
                        {o.name}
                      </Link>
                    </td>
                    <td className="text-right text-xs text-typography/60 md:px-3 md:py-3 md:text-left md:text-sm">
                      <time dateTime={o.createdAt}>{dateFormat.format(new Date(o.createdAt))}</time>
                    </td>
                    <td className="col-span-2 truncate text-typography/80 md:max-w-48 md:px-3 md:py-3">{o.customer.name}</td>
                    <td className="col-span-2 flex flex-wrap items-center gap-2 md:hidden">
                      <PaymentPill status={o.payment} />
                      <FulfillmentPill status={o.fulfillment} payment={o.payment} />
                      <span className="ml-auto text-sm font-medium tabular-nums text-typography">{money(orderTotals(o).total)}</span>
                    </td>
                    <td className="hidden md:table-cell md:px-3 md:py-3">
                      <PaymentPill status={o.payment} />
                    </td>
                    <td className="hidden md:table-cell md:px-3 md:py-3">
                      <FulfillmentPill status={o.fulfillment} payment={o.payment} />
                    </td>
                    <td className="hidden text-typography/65 md:table-cell md:px-3 md:py-3">
                      {items} {items === 1 ? "item" : "items"}
                    </td>
                    <td className="hidden text-right font-medium tabular-nums text-typography md:table-cell md:px-5 md:py-3">
                      {money(orderTotals(o).total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-between border-t border-primary-700/10 px-5 py-3 text-sm">
            <span className="text-typography/60">
              Page {page} of {pages}
            </span>
            <span className="flex gap-1">
              {page > 1 ? (
                <Link href={href(view, q, page - 1)} aria-label="Previous page" className="grid size-8 place-items-center rounded-lg hover:bg-primary-100">
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </Link>
              ) : null}
              {page < pages ? (
                <Link href={href(view, q, page + 1)} aria-label="Next page" className="grid size-8 place-items-center rounded-lg hover:bg-primary-100">
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Link>
              ) : null}
            </span>
          </nav>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<LoadingPanel />}>
      <OrderList searchParams={searchParams} />
    </Suspense>
  );
}
