import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatMoney } from "@/lib/format";
import { productJsonLd, serializeJsonLd } from "@/lib/schema-org";
import { getProductByHandle, getProducts } from "@/lib/shopify/client";
import { getSiteUrl } from "@/lib/shopify/config";
import { SPACE_LABELS } from "@/lib/shopify/schema";

type Props = { params: Promise<{ handle: string }> };

/**
 * Prerender every catalogue product at build time. Products added later are
 * rendered on first request and then cached. Cache Components requires at
 * least one entry here, so the catalogue must not be empty at build time.
 */
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) return { title: "Product not found" };
  return {
    title: product.title,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) notFound();
  const { fragrance } = product;

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(productJsonLd(product, getSiteUrl())),
        }}
      />

      <Link href="/shop" className="text-sm text-primary-600 hover:underline">
        ← All fragrance bags
      </Link>

      <h1 className="mt-6 text-3xl font-semibold">{product.title}</h1>
      {fragrance.scentFamily && (
        <p className="mt-1 text-primary-600">{fragrance.scentFamily}</p>
      )}
      <p className="mt-6 text-primary-800">{product.description}</p>

      <dl className="mt-10 grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm uppercase tracking-wide text-primary-600">
            Scent notes
          </dt>
          <dd className="mt-1">{fragrance.notes.join(", ") || "—"}</dd>
        </div>
        {fragrance.longevity && (
          <div>
            <dt className="text-sm uppercase tracking-wide text-primary-600">
              Lasts
            </dt>
            <dd className="mt-1">{fragrance.longevity}</dd>
          </div>
        )}
        {fragrance.spaces.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="text-sm uppercase tracking-wide text-primary-600">
              Made for
            </dt>
            <dd className="mt-2">
              <ul className="flex flex-wrap gap-2">
                {fragrance.spaces.map((space) => (
                  <li
                    key={space}
                    className="rounded-full bg-primary-200 px-3 py-1 text-xs font-semibold"
                  >
                    {SPACE_LABELS[space]}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      <h2 className="mt-12 text-lg font-medium">Pack sizes</h2>
      <ul className="mt-4 divide-y divide-primary-200 border-y border-primary-200">
        {product.variants.map((variant) => (
          <li key={variant.id} className="flex justify-between py-3">
            <span>{variant.title}</span>
            <span>
              {variant.availableForSale
                ? formatMoney(variant.price)
                : "Sold out"}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
