import {
  FULFILLMENT_LABELS,
  PAYMENT_LABELS,
  type FulfillmentStatus,
  type PaymentStatus,
} from "@/lib/admin/order-schema";

const TONES = {
  good: { pill: "bg-[#e7efe0] text-[#3f5a2c]", dot: "bg-[#5d8a3e]" },
  warn: { pill: "bg-[#fbefd9] text-[#7a5214]", dot: "bg-[#c98a1d]" },
  muted: { pill: "bg-primary-100 text-typography/70", dot: "bg-typography/40" },
  bad: { pill: "bg-[#f6e2dc] text-[#8a3423]", dot: "bg-[#b4492f]" },
} as const;

function Pill({ tone, children }: { tone: keyof typeof TONES; children: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${TONES[tone].pill}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${TONES[tone].dot}`} />
      {children}
    </span>
  );
}

export function PaymentPill({ status }: { status: PaymentStatus }) {
  const tone = status === "paid" ? "muted" : status === "pending" ? "warn" : "bad";
  return <Pill tone={tone}>{PAYMENT_LABELS[status]}</Pill>;
}

/** "To ship" only when there is something to do: unpaid orders are on hold, refunded ones won’t ship. */
export function FulfillmentPill({ status, payment }: { status: FulfillmentStatus; payment: PaymentStatus }) {
  if (status === "fulfilled") return <Pill tone="good">{FULFILLMENT_LABELS.fulfilled}</Pill>;
  if (payment === "refunded") return <Pill tone="muted">Not shipped</Pill>;
  if (payment === "pending") return <Pill tone="muted">On hold</Pill>;
  return <Pill tone="warn">{FULFILLMENT_LABELS.unfulfilled}</Pill>;
}
