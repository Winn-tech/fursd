"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, ChevronUp, Loader2, Plus } from "lucide-react";
import { useActionState, useId, useState } from "react";

import { Sachet } from "@/components/product/sachet";
import { addToBag } from "@/lib/cart/actions";
import type { AddToBagState } from "@/lib/cart/schema";
import type { Story } from "@/lib/home/stories";

const IDLE: AddToBagState = { status: "idle" };

/**
 * The bag under a story: thumbnail, name and price, a "+" that adds the first
 * available pack, and a chevron that opens every pack size.
 */
export function StoryProduct({ story, tone }: { story: Story; tone: { from: string; to: string } }) {
  const [state, action, pending] = useActionState(addToBag, IDLE);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const quickPack = story.packs.find((p) => p.available);
  const href = `/products/${story.handle}`;

  return (
    <div className="rounded-2xl border border-primary-700/12 bg-white shadow-[0_18px_40px_-30px_rgb(48_37_28/0.45)]">
      <div className="flex items-center gap-3 p-2.5 pr-3">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl"
          style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
        >
          {story.image ? (
            <Image src={story.image.url} alt="" fill sizes="3.5rem" className="object-cover" />
          ) : (
            <Sachet className="h-12 w-auto" />
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <Link
            href={href}
            className="line-clamp-2 text-sm font-medium leading-snug text-typography hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            {story.title}
          </Link>
          <p className="mt-0.5 text-sm tabular-nums text-typography/70">{story.soldOut ? "Sold out" : story.price}</p>
        </div>

        <form action={action}>
          {quickPack && <input type="hidden" name="variantId" value={quickPack.id} />}
          <input type="hidden" name="quantity" value="1" />
          <button
            type="submit"
            disabled={!quickPack || pending}
            aria-label={quickPack ? `Add ${story.title}, ${quickPack.title}, to bag` : `${story.title} is sold out`}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-typography text-cream transition hover:bg-primary-800 disabled:bg-typography/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            {pending ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : state.status === "added" ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <Plus aria-hidden="true" className="size-4" />
            )}
          </button>
        </form>
        {story.packs.length > 1 && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={`${open ? "Hide" : "Show"} pack sizes for ${story.title}`}
            className="-mr-1 grid size-8 shrink-0 place-items-center rounded-full text-typography/70 transition hover:bg-primary-100 hover:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            <ChevronUp aria-hidden="true" className={`size-4 transition-transform duration-300 ${open ? "" : "rotate-180"}`} />
          </button>
        )}
      </div>

      {open && (
        <ul id={panelId} className="divide-y divide-primary-700/10 border-t border-primary-700/10 px-3">
          {story.packs.map((pack) => (
            <li key={pack.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="text-typography/85">{pack.title}</span>
              <span className="flex items-center gap-3">
                <span className="tabular-nums text-typography/70">{pack.available ? pack.price : "Sold out"}</span>
                <form action={action}>
                  <input type="hidden" name="variantId" value={pack.id} />
                  <input type="hidden" name="quantity" value="1" />
                  <button
                    type="submit"
                    disabled={!pack.available || pending}
                    className="rounded-full border border-primary-700/25 px-3 py-1 text-xs font-semibold text-typography transition hover:border-primary-700 hover:bg-primary-700 hover:text-cream disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
                  >
                    Add<span className="sr-only"> {pack.title}</span>
                  </button>
                </form>
              </span>
            </li>
          ))}
        </ul>
      )}

      <div aria-live="polite">
        {state.status === "added" && (
          <p className="flex items-center justify-between gap-2 border-t border-primary-700/10 px-3 py-2 text-xs text-typography/80">
            Added to your bag
            {state.checkoutUrl && (
              <a href={state.checkoutUrl} className="font-semibold text-primary-800 underline underline-offset-2">
                Checkout
              </a>
            )}
          </p>
        )}
        {state.status === "error" && (
          <p className="border-t border-primary-700/10 px-3 py-2 text-xs text-typography/75">{state.message}</p>
        )}
      </div>
    </div>
  );
}
