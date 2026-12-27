import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { StoryProduct } from "@/components/home/stories/story-product";
import { scentTone } from "@/components/product/scent-tones";
import { toStory } from "@/lib/home/stories";
import type { Story } from "@/lib/journal/story";
import { productsForStory } from "@/lib/journal/story-products";
import { getCatalogue, getPopularProducts } from "@/lib/shopify/client";

const MAX_BAGS = 3;

/**
 * The bags a story is about, ready to add without leaving the page. Falls back
 * to the most popular ones, and hides when the shop has nothing to show.
 */
export async function StoryShop({ story }: { story: Story }) {
  const matches = productsForStory(story, (await getCatalogue()) ?? [], MAX_BAGS);
  const products = matches.length > 0 ? matches : await getPopularProducts(MAX_BAGS);
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="story-shop-heading" className="relative bg-primary-100 py-14 lg:py-16">
      <div aria-hidden="true" className="linen-texture absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-12 lg:items-center lg:px-10">
        <div className="lg:col-span-3">
          <h2
            id="story-shop-heading"
            className="text-3xl font-light leading-[1.1] tracking-[-0.03em] text-typography"
          >
            {matches.length > 0 ? "Bags for" : "Bags to go with"} <span className="font-semibold">this story</span>
          </h2>
          <Link
            href="/shop"
            className="group mt-4 inline-flex items-center gap-2 text-sm font-semibold text-typography underline decoration-primary-300 underline-offset-[6px] transition-colors hover:decoration-primary-700"
          >
            Shop all bags
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <ul className="grid items-start gap-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.id}>
              <StoryProduct story={toStory(product)} tone={scentTone(product.fragrance.scentFamily)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
