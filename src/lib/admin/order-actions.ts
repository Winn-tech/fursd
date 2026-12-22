"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getOrder, fulfillOrder } from "./orders-store";
import { FulfillSchema, shortOrderId } from "./order-schema";
import { requireAdmin } from "./session";

export type FulfillState = { error?: string; fieldErrors?: Record<string, string> };

/** Marks an order as shipped with its tracking number (or corrects tracking). */
export async function fulfill(_previous: FulfillState, formData: FormData): Promise<FulfillState> {
  await requireAdmin();

  const parsed = FulfillSchema.safeParse({
    orderId: formData.get("orderId"),
    carrier: formData.get("carrier"),
    trackingNumber: formData.get("trackingNumber") ?? "",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Check the shipping details.", fieldErrors };
  }

  const order = await getOrder(parsed.data.orderId);
  if (!order) return { error: "This order no longer exists." };
  if (order.payment !== "paid") return { error: "Only paid orders can be shipped." };

  const wasShipped = order.fulfillment === "fulfilled";
  await fulfillOrder(order.id, { carrier: parsed.data.carrier, number: parsed.data.trackingNumber });
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${shortOrderId(order.id)}?${wasShipped ? "tracking" : "shipped"}=1`);
}
