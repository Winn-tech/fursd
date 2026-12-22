import { SpaceScene } from "@/components/home/spaces/space-scenes";
import { PLACEMENTS } from "@/lib/discover/placements";
import { SPACE_LABELS, type Product } from "@/lib/shopify/schema";

/** Where this bag goes, with how to place it in each of its spaces. */
export function ProductSpaces({ product }: { product: Product }) {
  const placements = PLACEMENTS.filter((p) => product.fragrance.spaces.includes(p.space));
  if (placements.length === 0) return null;

  return (
    <section aria-labelledby="spaces-heading" className="bg-primary-100 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            Where it goes
          </p>
          <h2 id="spaces-heading" className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography sm:text-4xl">
            Made for <span className="font-semibold">{placements.length === 1 ? "one place" : `${placements.length} spaces`}</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-typography/75">
            No flame and nothing to plug in. Place it, close the door, and let the scent gather.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {placements.map((placement) => (
            <li key={placement.space} className="flex flex-col rounded-[1.75rem] bg-white p-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-700">
                {SPACE_LABELS[placement.space]}
              </span>
              <SpaceScene space={placement.space} className="mx-auto mt-3 h-28 w-full text-primary-700/75" />
              <h3 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-typography">{placement.where}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-typography/70">{placement.how}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
