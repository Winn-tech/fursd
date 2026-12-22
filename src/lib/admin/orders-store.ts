import "server-only";

import { io } from "next/cache";

import { MOCK_PRODUCTS } from "../shopify/mock-products";
import { parseProduct } from "../shopify/schema";
import type { Order, Tracking } from "./order-schema";

/**
 * DUMMY DATA. Sample orders until the Shopify Admin API is connected, kept
 * in this server's memory. Customers are invented and use example.com
 * addresses. Replace these functions with Admin API calls (orders query,
 * fulfillmentCreate); their signatures stay.
 */
type Store = { orders: Map<string, Order> };
const globalStore = globalThis as typeof globalThis & { __fursdAdminOrders?: Store };

const CUSTOMERS = [
  ["Avery Collins", "Austin", "TX", "78701"],
  ["Jordan Reyes", "Denver", "CO", "80202"],
  ["Morgan Ellis", "Portland", "OR", "97205"],
  ["Riley Bennett", "Charleston", "SC", "29401"],
  ["Casey Morgan", "Chicago", "IL", "60611"],
  ["Taylor Brooks", "Savannah", "GA", "31401"],
  ["Quinn Harper", "Seattle", "WA", "98101"],
  ["Rowan Hayes", "Nashville", "TN", "37203"],
  ["Sage Parker", "Boston", "MA", "02116"],
  ["Emerson Lane", "Santa Fe", "NM", "87501"],
  ["Hayden Price", "Minneapolis", "MN", "55401"],
  ["Reese Carter", "San Diego", "CA", "92101"],
] as const;
const STREETS = ["Maple Ave", "Oak St", "Linden Way", "Cedar Ln", "Elm Ct", "Willow Dr"];
const CARRIER_CYCLE = ["USPS", "UPS", "FedEx", "USPS"] as const;
const ORDER_COUNT = 28;
const FREE_SHIPPING_CENTS = 4000;
const SHIPPING_CENTS = 595;
const TAX_RATE = 0.06;

/** A small deterministic generator, so the sample data is the same every run. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

function seed(): Store {
  const rand = random(20261221);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const products = MOCK_PRODUCTS.map(parseProduct);
  const now = Date.now();
  const orders = new Map<string, Order>();

  for (let i = 0; i < ORDER_COUNT; i++) {
    // Newest first: i = 0 is a few hours old, the oldest about six weeks.
    const createdAt = new Date(now - (i * 36 + 2 + Math.floor(rand() * 20)) * 3600_000);
    const [name, city, region, postalCode] = CUSTOMERS[i % CUSTOMERS.length];
    const lineCount = 1 + Math.floor(rand() * 3);
    const lineItems = Array.from({ length: lineCount }, () => {
      const product = pick(products);
      const variant = pick(product.variants);
      return {
        productId: product.id,
        variantId: variant.id,
        title: product.title,
        packTitle: variant.title,
        quantity: 1 + Math.floor(rand() * 2),
        unitCents: Math.round(Number(variant.price.amount) * 100),
      };
    }).filter((item, index, all) => all.findIndex((x) => x.variantId === item.variantId) === index);

    const subtotal = lineItems.reduce((sum, item) => sum + item.unitCents * item.quantity, 0);
    const number = 1000 + ORDER_COUNT - i;
    const payment = i === 3 ? "pending" : i === 11 || i === 19 ? "refunded" : "paid";
    const shipped = i >= 6 && payment !== "refunded";
    const fulfilledAt = shipped ? new Date(createdAt.getTime() + 30 * 3600_000).toISOString() : null;
    const tracking: Tracking | null = shipped
      ? { carrier: CARRIER_CYCLE[i % CARRIER_CYCLE.length], number: `9400${String(1e11 + number * 7919).slice(0, 12)}` }
      : null;

    const id = `gid://shopify/Order/${5000 + number}`;
    orders.set(id, {
      id,
      name: `#${number}`,
      createdAt: createdAt.toISOString(),
      customer: { name, email: `${name.split(" ")[0].toLowerCase()}@example.com` },
      shippingAddress: {
        line1: `${100 + Math.floor(rand() * 900)} ${pick(STREETS)}`,
        city,
        region,
        postalCode,
        country: "United States",
      },
      lineItems,
      shippingCents: subtotal >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS,
      taxCents: Math.round(subtotal * TAX_RATE),
      currencyCode: "USD",
      payment,
      fulfillment: shipped ? "fulfilled" : "unfulfilled",
      tracking,
      fulfilledAt,
      note: i === 1 ? "It's a gift — please leave out the receipt." : null,
    });
  }
  return { orders };
}

/** The seed reads the clock, so tell Next.js a request-time read follows. */
async function store(): Promise<Store> {
  await io();
  return (globalStore.__fursdAdminOrders ??= seed());
}

export async function listOrders(): Promise<Order[]> {
  return [...(await store()).orders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrder(id: string): Promise<Order | null> {
  return (await store()).orders.get(id) ?? null;
}

/** Marks an order shipped, or updates its tracking if it already is. */
export async function fulfillOrder(id: string, tracking: Tracking): Promise<Order> {
  const s = await store();
  const order = s.orders.get(id);
  if (!order) throw new Error("Order not found");
  const updated: Order = {
    ...order,
    fulfillment: "fulfilled",
    tracking,
    fulfilledAt: order.fulfilledAt ?? new Date().toISOString(),
  };
  s.orders.set(id, updated);
  return updated;
}

/** Paid sales over the last `days` days: what Shopify's sales report returns. */
export async function getSalesSince(days: number): Promise<{ orders: number; totalCents: number }> {
  const orders = [...(await store()).orders.values()];
  const since = Date.now() - days * 24 * 60 * 60 * 1000;
  const paid = orders.filter((o) => o.payment === "paid" && Date.parse(o.createdAt) >= since);
  const totalCents = paid.reduce(
    (sum, o) => sum + o.lineItems.reduce((s, i) => s + i.unitCents * i.quantity, 0) + o.shippingCents + o.taxCents,
    0,
  );
  return { orders: paid.length, totalCents };
}
