import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, Mail, StickyNote } from "lucide-react";
import { Suspense } from "react";

import { FulfillForm } from "@/components/admin/fulfill-form";
import { FulfillmentPill, PaymentPill } from "@/components/admin/order-pills";
import { DummyDataNote } from "@/components/admin/page-header";
import { money, orderTotals, trackingUrl } from "@/lib/admin/order-schema";
import { getOrder } from "@/lib/admin/orders-store";
import { shortId } from "@/lib/admin/product-schema";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../../loading-panel";

export const metadata: Metadata = { title: "Order" };

const dateTime = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-primary-700/10 bg-white p-5">
      <h2 className="text-sm font-semibold text-typography">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

async function OrderDetail({ params, searchParams }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^\d{1,20}$/.test(id)) notFound();
  const order = await getOrder(`gid://shopify/Order/${id}`);
  if (!order) notFound();
  const { shipped, tracking } = await searchParams;
  const notice = shipped === "1" ? "Marked as shipped" : tracking === "1" ? "Tracking updated" : null;

  const totals = orderTotals(order);
  const link = order.tracking ? trackingUrl(order.tracking) : null;
  const a = order.shippingAddress;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tabular-nums tracking-[-0.02em] text-typography">Order {order.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-typography/60">
            <PaymentPill status={order.payment} />
            <FulfillmentPill status={order.fulfillment} payment={order.payment} />
            <time dateTime={order.createdAt}>{dateTime.format(new Date(order.createdAt))}</time>
          </div>
        </div>
      </div>

      {notice && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-[#e7efe0] px-4 py-2.5 text-sm font-medium text-[#3f5a2c]">
          <Check aria-hidden="true" className="size-4" />
          {notice}
          {notice === "Marked as shipped" && <span className="font-normal">· With Shopify connected, the customer gets a shipping email.</span>}
        </p>
      )}
      <DummyDataNote subject="orders" />

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Card title={`Items (${order.lineItems.length})`}>
            <ul className="divide-y divide-primary-700/10">
              {order.lineItems.map((item) => (
                <li key={item.variantId} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                  <div className="min-w-0">
                    <Link href={`/admin/products/${shortId(item.productId)}`} className="block truncate text-sm font-medium text-typography hover:underline">
                      {item.title}
                    </Link>
                    <p className="text-xs text-typography/55">
                      {item.packTitle} · {money(item.unitCents)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium tabular-nums text-typography">{money(item.unitCents * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-primary-700/10 pt-3 text-sm">
              <div className="flex justify-between text-typography/70">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{money(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-typography/70">
                <dt>Shipping</dt>
                <dd className="tabular-nums">{totals.shipping === 0 ? "Free" : money(totals.shipping)}</dd>
              </div>
              <div className="flex justify-between text-typography/70">
                <dt>Tax</dt>
                <dd className="tabular-nums">{money(totals.tax)}</dd>
              </div>
              <div className="flex justify-between pt-1.5 text-base font-semibold text-typography">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(totals.total)}</dd>
              </div>
            </dl>
            {order.payment === "refunded" && (
              <p className="mt-3 rounded-lg bg-[#f6e2dc] px-3 py-2 text-xs text-[#8a3423]">This order was refunded in full.</p>
            )}
          </Card>

          <Card title="Shipping">
            {order.payment === "refunded" ? (
              <p className="text-sm text-typography/65">Refunded orders aren&apos;t shipped.</p>
            ) : order.payment === "pending" ? (
              <p className="text-sm text-typography/65">
                Waiting for payment. You can ship once the payment is confirmed.
              </p>
            ) : order.fulfillment === "fulfilled" && order.tracking ? (
              <div className="space-y-4">
                <dl className="grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-typography/55">Carrier</dt>
                    <dd className="mt-0.5 font-medium text-typography">{order.tracking.carrier}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-typography/55">Tracking number</dt>
                    <dd className="mt-0.5 font-mono text-[13px] text-typography">
                      {link ? (
                        <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                          {order.tracking.number}
                          <ExternalLink aria-hidden="true" className="size-3" />
                          <span className="sr-only">(opens the carrier&apos;s site)</span>
                        </a>
                      ) : (
                        order.tracking.number
                      )}
                    </dd>
                  </div>
                  {order.fulfilledAt && (
                    <div>
                      <dt className="text-xs text-typography/55">Shipped</dt>
                      <dd className="mt-0.5 text-typography">
                        <time dateTime={order.fulfilledAt}>{dateTime.format(new Date(order.fulfilledAt))}</time>
                      </dd>
                    </div>
                  )}
                </dl>
                <details className="group rounded-lg border border-primary-700/10 px-3 py-2">
                  <summary className="cursor-pointer text-sm font-medium text-primary-700">Correct the tracking</summary>
                  <div className="pt-3 pb-1">
                    <FulfillForm orderId={order.id} current={order.tracking} />
                  </div>
                </details>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-typography/65">Pack the items, then add the tracking number from the shipping label.</p>
                <FulfillForm orderId={order.id} />
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          {order.note && (
            <Card title="Customer note">
              <p className="flex gap-2 text-sm text-typography/80">
                <StickyNote aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary-700" />
                {order.note}
              </p>
            </Card>
          )}
          <Card title="Customer">
            <p className="text-sm font-medium text-typography">{order.customer.name}</p>
            <a href={`mailto:${order.customer.email}`} className="mt-1 inline-flex items-center gap-1.5 text-sm text-primary-700 hover:underline">
              <Mail aria-hidden="true" className="size-3.5" />
              {order.customer.email}
            </a>
          </Card>
          <Card title="Ship to">
            <address className="text-sm not-italic leading-relaxed text-typography/80">
              {order.customer.name}
              <br />
              {a.line1}
              <br />
              {a.city}, {a.region} {a.postalCode}
              <br />
              {a.country}
            </address>
          </Card>
          <Card title="Refunds">
            <p className="text-xs leading-relaxed text-typography/60">
              Refunds go back through the customer&apos;s payment method, so they&apos;re made in Shopify admin. A link
              to this order there appears once the store is connected.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function OrderPage(props: PageProps<"/admin/orders/[id]">) {
  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-typography/65 hover:text-typography">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Orders
      </Link>
      <Suspense fallback={<LoadingPanel />}>
        <OrderDetail {...props} />
      </Suspense>
    </div>
  );
}
