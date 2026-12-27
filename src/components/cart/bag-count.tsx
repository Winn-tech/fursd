import { getBag } from "@/lib/cart/get-bag";

/** How many items are in the bag, as a small badge. Nothing when it is empty. */
export async function BagCount() {
  const bag = await getBag();
  if (!bag || bag.totalQuantity === 0) return null;

  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent-400 px-1.5 text-[11px] font-bold leading-none tabular-nums text-primary-950">
      {bag.totalQuantity}
      <span className="sr-only"> {bag.totalQuantity === 1 ? "item" : "items"}</span>
    </span>
  );
}
