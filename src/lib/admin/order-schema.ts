import { z } from "zod";

/**
 * Orders as the admin sees them. Mirrors Shopify's Order: financial status
 * (payment) and fulfillment status (shipping) are separate. Money is kept in
 * cents so totals never drift.
 */
export const PAYMENT_STATUSES = ["paid", "pending", "refunded"] as const;
export const FULFILLMENT_STATUSES = ["unfulfilled", "fulfilled"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type FulfillmentStatus = (typeof FULFILLMENT_STATUSES)[number];

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Payment pending",
  refunded: "Refunded",
};
export const FULFILLMENT_LABELS: Record<FulfillmentStatus, string> = {
  unfulfilled: "To ship",
  fulfilled: "Shipped",
};

export const CARRIERS = ["USPS", "UPS", "FedEx", "DHL", "Other"] as const;
export type Carrier = (typeof CARRIERS)[number];

export type LineItem = {
  productId: string;
  variantId: string;
  title: string;
  packTitle: string;
  quantity: number;
  unitCents: number;
};

export type Tracking = { carrier: Carrier; number: string };

export type Order = {
  id: string;
  /** Shopify's display number, e.g. "#1024". */
  name: string;
  createdAt: string;
  customer: { name: string; email: string };
  shippingAddress: { line1: string; city: string; region: string; postalCode: string; country: string };
  lineItems: LineItem[];
  shippingCents: number;
  taxCents: number;
  currencyCode: "USD";
  payment: PaymentStatus;
  fulfillment: FulfillmentStatus;
  tracking: Tracking | null;
  fulfilledAt: string | null;
  note: string | null;
};

/** The order list's tabs. "to-ship" is what needs doing: paid and not yet shipped. */
export const ORDER_VIEWS = ["all", "to-ship", "shipped", "unpaid", "refunded"] as const;
export type OrderView = (typeof ORDER_VIEWS)[number];
export const VIEW_LABELS: Record<OrderView, string> = {
  all: "All",
  "to-ship": "To ship",
  shipped: "Shipped",
  unpaid: "Unpaid",
  refunded: "Refunded",
};

export function inView(order: Order, view: OrderView) {
  switch (view) {
    case "all":
      return true;
    case "to-ship":
      return order.payment === "paid" && order.fulfillment === "unfulfilled";
    case "shipped":
      return order.fulfillment === "fulfilled";
    case "unpaid":
      return order.payment === "pending";
    case "refunded":
      return order.payment === "refunded";
  }
}

export function orderTotals(order: Pick<Order, "lineItems" | "shippingCents" | "taxCents">) {
  const subtotal = order.lineItems.reduce((sum, item) => sum + item.unitCents * item.quantity, 0);
  return { subtotal, shipping: order.shippingCents, tax: order.taxCents, total: subtotal + order.shippingCents + order.taxCents };
}

export function itemCount(order: Pick<Order, "lineItems">) {
  return order.lineItems.reduce((sum, item) => sum + item.quantity, 0);
}

export function money(cents: number, currencyCode = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode }).format(cents / 100);
}

const TRACKING_PAGES: Partial<Record<Carrier, string>> = {
  USPS: "https://tools.usps.com/go/TrackConfirmAction?tLabels=",
  UPS: "https://www.ups.com/track?tracknum=",
  FedEx: "https://www.fedex.com/fedextrack/?trknbr=",
  DHL: "https://www.dhl.com/us-en/home/tracking/tracking-express.html?tracking-id=",
};

/** The carrier's public tracking page, or null for "Other". */
export function trackingUrl(tracking: Tracking): string | null {
  const base = TRACKING_PAGES[tracking.carrier];
  return base ? `${base}${encodeURIComponent(tracking.number)}` : null;
}

export const FulfillSchema = z.object({
  orderId: z.string().regex(/^gid:\/\/shopify\/Order\/\d+$/),
  carrier: z.enum(CARRIERS, { error: "Choose a carrier." }),
  trackingNumber: z
    .string()
    .trim()
    .transform((s) => s.replace(/\s+/g, "").toUpperCase())
    .pipe(z.string().regex(/^[A-Z0-9-]{6,40}$/, "Tracking numbers are 6 to 40 letters and digits.")),
});

export function shortOrderId(gid: string) {
  return gid.split("/").pop() ?? gid;
}
