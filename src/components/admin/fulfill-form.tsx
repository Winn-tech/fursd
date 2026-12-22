"use client";

import { Loader2, Truck } from "lucide-react";
import { useActionState } from "react";

import { fulfill, type FulfillState } from "@/lib/admin/order-actions";
import { CARRIERS, type Tracking } from "@/lib/admin/order-schema";

const INITIAL: FulfillState = {};

const input =
  "w-full rounded-lg border border-primary-700/20 bg-white px-3 py-2 text-sm text-typography outline-none transition focus:border-primary-700 focus:ring-2 focus:ring-primary-700/15 aria-[invalid=true]:border-[#9a3b2a]";

/** Carrier and tracking number; marks the order shipped, or corrects tracking. */
export function FulfillForm({ orderId, current }: { orderId: string; current?: Tracking | null }) {
  const [state, action, pending] = useActionState(fulfill, INITIAL);
  const errors = state.fieldErrors ?? {};
  const editing = Boolean(current);

  return (
    <form action={action} className="space-y-3" noValidate>
      <input type="hidden" name="orderId" value={orderId} />
      <div className="grid gap-3 sm:grid-cols-[9rem_1fr]">
        <div>
          <label htmlFor="carrier" className="text-xs font-medium text-typography/70">
            Carrier
          </label>
          <select
            id="carrier"
            name="carrier"
            defaultValue={current?.carrier ?? "USPS"}
            aria-invalid={errors.carrier ? true : undefined}
            className={`${input} mt-1`}
          >
            {CARRIERS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="trackingNumber" className="text-xs font-medium text-typography/70">
            Tracking number
          </label>
          <input
            id="trackingNumber"
            name="trackingNumber"
            defaultValue={current?.number}
            autoComplete="off"
            spellCheck={false}
            maxLength={60}
            aria-invalid={errors.trackingNumber ? true : undefined}
            aria-describedby={errors.trackingNumber ? "tracking-error" : undefined}
            className={`${input} mt-1 font-mono text-[13px]`}
          />
        </div>
      </div>
      {errors.trackingNumber && (
        <p id="tracking-error" className="text-xs font-medium text-[#9a3b2a]">
          {errors.trackingNumber}
        </p>
      )}
      {state.error && !state.fieldErrors && (
        <p role="alert" className="text-sm font-medium text-[#9a3b2a]">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-typography px-4 py-2 text-sm font-semibold text-cream transition hover:bg-primary-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
      >
        {pending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Truck aria-hidden="true" className="size-4" />}
        {pending ? "Saving…" : editing ? "Update tracking" : "Mark as shipped"}
      </button>
    </form>
  );
}
