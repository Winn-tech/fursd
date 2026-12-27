import Link from "next/link";

import { SpaceScene } from "@/components/home/spaces/space-scenes";
import { SPACE_LABELS, SPACES, type Space } from "@/lib/shopify/schema";

/**
 * How each tag hangs: the cord's length, and the time and head start of its
 * swing. All differ, so the row falls and moves unevenly like a real wardrobe.
 */
const HANG: Record<Space, { cord: string; time: string; delay: string }> = {
  closets: { cord: "1.25rem", time: "2.6s", delay: "-0.4s" },
  drawers: { cord: "2.25rem", time: "3.1s", delay: "-2.2s" },
  dressers: { cord: "1.5rem", time: "2.8s", delay: "-1.3s" },
  cars: { cord: "2.75rem", time: "3.3s", delay: "-3.9s" },
  home: { cord: "1.75rem", time: "2.9s", delay: "-0.9s" },
};

/**
 * A bronze wardrobe rail with a linen swing tag for each space, linking to the
 * bags made for it. The tags swing gently (see .rail-tag in globals.css). On
 * small screens they also slide along the rail.
 *
 * On desktop the rail runs the full width of the nearest positioned ancestor.
 */
export function SpaceRail({ className = "" }: { className?: string }) {
  return (
    <div className={`relative lg:static ${className}`}>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 h-2 bg-linear-to-b from-accent-300 via-accent-600 to-primary-900 shadow-[0_10px_18px_-4px_rgb(0_0_0/0.6)]"
      />
      <ul className="relative flex snap-x scroll-px-6 gap-4 overflow-x-auto px-6 pb-8 [scrollbar-width:none] lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
        {SPACES.map((space) => (
          <li key={space} className="w-32 shrink-0 snap-start lg:w-auto">
            <Link
              href={`/shop?space=${space}`}
              style={
                {
                  "--swing-time": HANG[space].time,
                  "--swing-delay": HANG[space].delay,
                } as React.CSSProperties
              }
              className="rail-tag group block rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-300"
            >
              {/* Hook over the rail, then the cord down to the eyelet */}
              <span aria-hidden="true" className="relative block" style={{ height: HANG[space].cord }}>
                <span className="absolute left-1/2 top-0 h-3.5 w-2.5 -translate-x-1/2 rounded-full border-[1.5px] border-accent-200" />
                <span className="absolute -bottom-4 left-1/2 top-3 z-10 w-px -translate-x-1/2 bg-accent-300" />
              </span>
              <span className="block drop-shadow-[0_18px_18px_rgb(0_0_0/0.4)]">
                <span className="swing-tag relative block bg-linear-to-b from-primary-100 to-sand px-2 pb-2.5 pt-6 text-center text-typography">
                  <span aria-hidden="true" className="linen-texture absolute inset-0" />
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-2.5 size-3 -translate-x-1/2 rounded-full border-2 border-accent-500 bg-ink"
                  />
                  <SpaceScene space={space} className="relative mx-auto h-16 w-full text-primary-700" />
                  <span className="relative mt-1 block text-xs font-semibold tracking-[-0.01em]">
                    {SPACE_LABELS[space]}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
