import { describe, expect, it } from "vitest";

import { FulfillSchema, inView, orderTotals, trackingUrl, type Order } from "./order-schema";

const base: Order = {
  id: "gid://shopify/Order/5001",
  name: "#1001",
  createdAt: "2026-12-01T10:00:00.000Z",
  customer: { name: "Sample Customer", email: "sample@example.com" },
  shippingAddress: { line1: "1 Main St", city: "Austin", region: "TX", postalCode: "78701", country: "United States" },
  lineItems: [
    { productId: "p", variantId: "v1", title: "Cedar & Linen", packTitle: "Single bag", quantity: 2, unitCents: 1800 },
    { productId: "p", variantId: "v2", title: "Cedar & Linen", packTitle: "Set of 3", quantity: 1, unitCents: 4800 },
  ],
  shippingCents: 0,
  taxCents: 504,
  currencyCode: "USD",
  payment: "paid",
  fulfillment: "unfulfilled",
  tracking: null,
  fulfilledAt: null,
  note: null,
};

describe("orders", () => {
  it("adds up totals in cents", () => {
    expect(orderTotals(base)).toEqual({ subtotal: 8400, shipping: 0, tax: 504, total: 8904 });
  });

  it("puts paid, unshipped orders in To ship only", () => {
    expect(inView(base, "to-ship")).toBe(true);
    expect(inView({ ...base, payment: "pending" }, "to-ship")).toBe(false);
    expect(inView({ ...base, fulfillment: "fulfilled" }, "shipped")).toBe(true);
    expect(inView({ ...base, payment: "refunded" }, "refunded")).toBe(true);
  });

  it("normalises tracking numbers and rejects junk", () => {
    const ok = FulfillSchema.safeParse({ orderId: base.id, carrier: "UPS", trackingNumber: " 1z 999 aa1 0123456784 " });
    expect(ok.success && ok.data.trackingNumber).toBe("1Z999AA10123456784");
    expect(FulfillSchema.safeParse({ orderId: base.id, carrier: "UPS", trackingNumber: "<script>" }).success).toBe(false);
    expect(FulfillSchema.safeParse({ orderId: base.id, carrier: "Pigeon", trackingNumber: "ABC12345" }).success).toBe(false);
    expect(FulfillSchema.safeParse({ orderId: "5001", carrier: "UPS", trackingNumber: "ABC12345" }).success).toBe(false);
  });

  it("links to the carrier's tracking page", () => {
    expect(trackingUrl({ carrier: "USPS", number: "9400 1" })).toBe(
      "https://tools.usps.com/go/TrackConfirmAction?tLabels=9400%201",
    );
    expect(trackingUrl({ carrier: "Other", number: "X" })).toBeNull();
  });
});
