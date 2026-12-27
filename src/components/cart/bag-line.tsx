"use client";

import { Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";

import { Sachet } from "@/components/product/sachet";
import { scentTone } from "@/components/product/scent-tones";
import { updateBagLine } from "@/lib/cart/actions";
import { MAX_LINE_QUANTITY, type BagLine } from "@/lib/cart/schema";
import { formatMoney } from "@/lib/format";

const stepClass =
  "grid size-10 place-items-center rounded-full text-typography transition hover:bg-primary-100 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-primary-700";

/** One pack in the bag. Each button submits the quantity it leads to. */
export function BagLineItem({ line }: { line: BagLine }) {
  const [state, action, pending] = useActionState(updateBagLine, {});
  const href = `/products/${line.handle}`;
  const tone = scentTone(line.scentFamily);
  const name = `${line.title}, ${line.pack}`;

  return (
    <li className="flex gap-4 border-t border-primary-700/15 py-6 sm:gap-6">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative grid h-28 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl"
        style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
      >
        {line.image ? (
          <Image src={line.image.url} alt="" fill sizes="6rem" className="object-cover" />
        ) : (
          <Sachet className="h-24 w-auto" />
        )}
      </Link>

      <div className={`min-w-0 flex-1 transition-opacity ${pending ? "opacity-50" : ""}`}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold leading-snug tracking-[-0.01em] text-typography">
              <Link
                href={href}
                className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
              >
                {line.title}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-typography/70">
              {line.pack} · {formatMoney(line.unitPrice)}
            </p>
          </div>
          <p className="text-base font-semibold tabular-nums text-typography">{formatMoney(line.total)}</p>
        </div>

        <form action={action} className="mt-4 flex items-center justify-between gap-4">
          <input type="hidden" name="lineId" value={line.id} />
          <div className="flex items-center rounded-full border border-primary-700/25 bg-white">
            <button
              name="quantity"
              value={line.quantity - 1}
              disabled={pending || line.quantity <= 1}
              aria-label={`One fewer ${name}`}
              className={stepClass}
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <span className="min-w-7 text-center text-sm font-semibold tabular-nums text-typography">
              <span className="sr-only">Quantity: </span>
              {line.quantity}
            </span>
            <button
              name="quantity"
              value={line.quantity + 1}
              disabled={pending || line.quantity >= MAX_LINE_QUANTITY}
              aria-label={`One more ${name}`}
              className={stepClass}
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
          <button
            name="quantity"
            value={0}
            disabled={pending}
            aria-label={`Remove ${name}`}
            className="py-2 text-sm text-typography/70 underline decoration-primary-300 underline-offset-4 transition-colors hover:text-typography hover:decoration-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            Remove
          </button>
        </form>
        {state.message && (
          <p role="alert" className="mt-3 text-sm text-red-800">
            {state.message}
          </p>
        )}
      </div>
    </li>
  );
}
