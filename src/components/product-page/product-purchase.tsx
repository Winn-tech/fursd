"use client";

import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useActionState, useId, useState } from "react";

import { addToBag } from "@/lib/cart/actions";
import { MAX_QUANTITY, type AddToBagState } from "@/lib/cart/schema";
import { formatMoney } from "@/lib/format";
import type { Money } from "@/lib/shopify/schema";

export type PurchaseVariant = {
  id: string;
  title: string;
  price: Money;
  availableForSale: boolean;
};

const IDLE: AddToBagState = { status: "idle" };

/**
 * Pack choice, quantity and "Add to bag". The add runs as a Server Action
 * against Shopify's Cart API; payment happens on Shopify's own checkout.
 * Works without JavaScript too, because it is a plain form.
 */
export function ProductPurchase({ variants }: { variants: PurchaseVariant[] }) {
  const firstAvailable = variants.find((v) => v.availableForSale) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable.id);
  const [quantity, setQuantity] = useState(1);
  const [state, formAction, pending] = useActionState(addToBag, IDLE);
  const groupId = useId();

  const variant = variants.find((v) => v.id === variantId) ?? firstAvailable;
  const soldOut = !variant.availableForSale;
  const total = formatMoney({
    amount: (Number(variant.price.amount) * quantity).toFixed(2),
    currencyCode: variant.price.currencyCode,
  });
  const singlePack = variants.length === 1;

  return (
    <form action={formAction} className="mt-8">
      {singlePack ? (
        <input type="hidden" name="variantId" value={variant.id} />
      ) : (
        <fieldset>
          <legend id={groupId} className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-700">
            Choose your pack
          </legend>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {variants.map((v) => (
              <label
                key={v.id}
                className="group relative flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-primary-700/20 bg-white px-4 py-3.5 transition has-[:checked]:border-primary-700 has-[:checked]:bg-cream has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-primary-700)] has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-55 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-700"
              >
                <input
                  type="radio"
                  name="variantId"
                  value={v.id}
                  checked={v.id === variantId}
                  disabled={!v.availableForSale}
                  onChange={() => setVariantId(v.id)}
                  className="sr-only"
                />
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-4 place-items-center rounded-full border border-primary-700/40 group-has-[:checked]:border-primary-700"
                  >
                    <span className="size-2 rounded-full bg-primary-700 opacity-0 group-has-[:checked]:opacity-100" />
                  </span>
                  <span className="text-sm font-semibold text-typography">{v.title}</span>
                </span>
                <span className="text-sm tabular-nums text-typography/80">
                  {v.availableForSale ? formatMoney(v.price) : "Sold out"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex items-center justify-between rounded-full border border-primary-700/25 bg-white sm:w-36">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="grid size-12 place-items-center rounded-full text-typography transition hover:bg-primary-100 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <label className="sr-only" htmlFor={`${groupId}-qty`}>
            Quantity
          </label>
          <input
            id={`${groupId}-qty`}
            name="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_QUANTITY}
            value={quantity}
            onChange={(e) => {
              const next = Number(e.target.value);
              if (Number.isInteger(next)) setQuantity(Math.min(MAX_QUANTITY, Math.max(1, next)));
            }}
            className="w-10 bg-transparent text-center text-sm font-semibold tabular-nums text-typography outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
            disabled={quantity >= MAX_QUANTITY}
            aria-label="Increase quantity"
            className="grid size-12 place-items-center rounded-full text-typography transition hover:bg-primary-100 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>

        <button
          type="submit"
          disabled={soldOut || pending}
          className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-full bg-typography px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
        >
          <ShoppingBag aria-hidden="true" className="size-4" />
          {soldOut ? "Sold out" : pending ? "Adding…" : (
            <>
              Add to bag <span aria-hidden="true" className="opacity-50">·</span>{" "}
              <span className="tabular-nums">{total}</span>
            </>
          )}
        </button>
      </div>

      <div aria-live="polite" className="min-h-0">
        {state.status === "added" && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary-100 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-medium text-typography">
              <Check aria-hidden="true" className="size-4 text-primary-700" />
              Added to your bag
              {state.totalQuantity ? (
                <span className="text-typography/65">
                  ({state.totalQuantity} {state.totalQuantity === 1 ? "item" : "items"})
                </span>
              ) : null}
            </p>
            {state.checkoutUrl && (
              <a
                href={state.checkoutUrl}
                className="text-sm font-semibold text-primary-800 underline decoration-primary-700/40 underline-offset-4 hover:decoration-primary-700"
              >
                Checkout
              </a>
            )}
          </div>
        )}
        {state.status === "error" && (
          <p role="alert" className="mt-4 rounded-2xl border border-primary-700/20 bg-cream px-4 py-3 text-sm text-typography/85">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
