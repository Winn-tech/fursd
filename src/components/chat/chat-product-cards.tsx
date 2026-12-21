import Image from "next/image";
import Link from "next/link";

import { Sachet } from "@/components/product/sachet";
import { scentTone } from "@/components/product/scent-tones";
import type { ChatProductCard } from "@/lib/chat/cards";

type Props = { products: ChatProductCard[]; onNavigate: () => void };

/**
 * The products a reply recommends, as small cards in a row that scrolls
 * sideways. A smaller take on the shop's product cards, sized for the panel.
 */
export function ChatProductCards({ products, onNavigate }: Props) {
  return (
    <ul
      aria-label="Recommended fragrance bags"
      className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
    >
      {products.map((product) => (
        <li key={product.handle} className="w-36 shrink-0 snap-start">
          <ChatCard product={product} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  );
}

function ChatCard({ product, onNavigate }: { product: ChatProductCard; onNavigate: () => void }) {
  const tone = scentTone(product.scentFamily);
  const scentLine = [product.scentFamily, ...product.notes].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/products/${product.handle}`}
      onClick={onNavigate}
      className="group block rounded-[1.25rem] outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
    >
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem]"
        style={{ background: `linear-gradient(160deg, ${tone.from}, ${tone.to})` }}
      >
        {product.image ? (
          <Image
            src={product.image.url}
            alt=""
            fill
            sizes="9rem"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0">
            <div className="absolute inset-x-[16%] bottom-[-10%] top-[12%] rounded-t-full bg-white/35" />
            <div className="absolute left-1/2 top-0 w-[56%] -translate-x-1/2">
              <div className="card-sway">
                <Sachet className="h-auto w-full drop-shadow-[0_10px_12px_rgb(48_37_28/0.16)]" />
              </div>
            </div>
          </div>
        )}
        {(product.soldOut || product.badge) && (
          <span
            className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] shadow-sm ${
              product.soldOut ? "bg-typography text-cream" : "bg-cream/95 text-primary-800"
            }`}
          >
            {product.soldOut ? "Sold out" : product.badge}
          </span>
        )}
      </div>
      <div className="px-0.5 pt-2">
        {scentLine && (
          <p className="truncate text-[9px] font-semibold uppercase tracking-[0.14em] text-primary-600">
            {scentLine}
          </p>
        )}
        <p className="mt-0.5 truncate text-sm font-semibold text-typography group-hover:underline group-hover:underline-offset-2">
          {product.title}
        </p>
        <p className="mt-0.5 text-xs tabular-nums text-typography/75">{product.price}</p>
      </div>
    </Link>
  );
}
