import Image from "next/image";

import { Sachet } from "@/components/product/sachet";
import type { Story } from "@/lib/home/stories";

type Props = {
  story: Story;
  tone: { from: string; to: string };
  active: boolean;
  reduceMotion: boolean;
};

/**
 * The tall part of a card: the product photo from Shopify, or the
 * illustrated bag on its scent colour until a photo is uploaded.
 */
export function StoryMedia({ story, tone, active, reduceMotion }: Props) {
  const scent = story.notes.slice(0, 3).join(" · ") || story.scentFamily;

  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-[1.75rem]"
      style={{ background: `linear-gradient(165deg, ${tone.from}, ${tone.to})` }}
    >
      {story.image ? (
        <Image
          src={story.image.url}
          alt={story.image.alt}
          fill
          sizes="(min-width: 1024px) 21rem, (min-width: 640px) 19rem, 72vw"
          className="object-cover"
        />
      ) : (
        <>
          <div aria-hidden="true" className="linen-texture absolute inset-0" />
          <div aria-hidden="true" className="absolute left-1/2 top-0 w-[52%] -translate-x-1/2">
            <div className={active && !reduceMotion ? "sachet-sway" : undefined}>
              <Sachet className="h-auto w-full drop-shadow-[0_18px_22px_rgb(48_37_28/0.18)]" />
            </div>
          </div>
        </>
      )}

      {(story.badge || story.soldOut) && (
        <span className="absolute top-4 left-4 rounded-full bg-cream/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-800">
          {story.soldOut ? "Sold out" : story.badge}
        </span>
      )}

      {scent && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-white/50 to-transparent" />
          <p className="absolute inset-x-5 bottom-5 text-center text-sm font-medium leading-snug text-typography">
            {scent}
          </p>
        </>
      )}
    </div>
  );
}
