import { Sachet } from "@/components/product/sachet";

/** Bags hanging from the rail: cord length, size and sway timing differ. */
const RAIL_BAGS = [
  { left: "8%", cord: "h-10", width: "w-[24%]", delay: "-0.6s" },
  { left: "38%", cord: "h-20", width: "w-[27%]", delay: "-2.1s" },
  { left: "70%", cord: "h-6", width: "w-[22%]", delay: "-1.3s" },
];

/**
 * Shop page opening: a short statement beside a wardrobe rail with three
 * bags hanging from it. Static, so it renders before the catalogue loads.
 */
export function ShopHero() {
  return (
    <section aria-labelledby="shop-title" className="relative overflow-hidden bg-cream">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 lg:grid-cols-12 lg:px-10 lg:py-16">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.32em] text-primary-700">
            <span aria-hidden="true" className="h-px w-10 bg-primary-700" />
            The collection
          </p>
          <h1
            id="shop-title"
            className="mt-5 text-4xl font-light leading-[1.08] tracking-[-0.035em] text-typography sm:text-5xl"
          >
            Fragrance bags, <span className="font-semibold">made for where they live</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-typography/75 sm:text-base">
            Naturally scented bags for closets, drawers, dressers, cars and every corner of the home.
            Start with a space, then find the scent that suits it.
          </p>
        </div>

        {/* Wardrobe rail. Decorative, and only on wide screens. */}
        <div aria-hidden="true" className="relative hidden h-64 lg:col-span-5 lg:block">
          <div className="absolute inset-x-0 top-6 h-[3px] rounded-full bg-primary-700/60" />
          <div className="absolute left-0 top-3 size-[9px] rounded-full bg-primary-700/60" />
          <div className="absolute right-0 top-3 size-[9px] rounded-full bg-primary-700/60" />
          {RAIL_BAGS.map((bag) => (
            <div
              key={bag.left}
              className={`absolute top-6 ${bag.width}`}
              style={{ left: bag.left }}
            >
              <div className="sachet-sway" style={{ animationDelay: bag.delay }}>
                <div className={`mx-auto w-px bg-primary-700/50 ${bag.cord}`} />
                <Sachet className="-mt-1 h-auto w-full drop-shadow-[0_14px_18px_rgb(48_37_28/0.14)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
