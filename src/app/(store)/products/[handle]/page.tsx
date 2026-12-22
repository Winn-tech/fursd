import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductDetails } from "@/components/product-page/product-details";
import { ProductGallery } from "@/components/product-page/product-gallery";
import { ProductInfo } from "@/components/product-page/product-info";
import { ProductScent } from "@/components/product-page/product-scent";
import { ProductSpaces } from "@/components/product-page/product-spaces";
import { RelatedProducts } from "@/components/product-page/related-products";
import { scentTone } from "@/components/product/scent-tones";
import { productJsonLd, serializeJsonLd } from "@/lib/schema-org";
import { getProductByHandle, getProducts } from "@/lib/shopify/client";
import { getSiteUrl } from "@/lib/shopify/config";

/**
 * Prerender every catalogue product at build time. Products added later are
 * rendered on first request and then cached. Cache Components requires at
 * least one entry here, so the catalogue must not be empty at build time.
 */
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) return { title: "Product not found" };

  const image = product.featuredImage ?? product.images[0];
  const description = product.description.slice(0, 160);
  return {
    title: product.title,
    description,
    alternates: { canonical: `/products/${product.handle}` },
    openGraph: {
      title: product.title,
      description,
      url: `/products/${product.handle}`,
      images: image ? [{ url: image.url, alt: image.altText ?? product.title }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) notFound();

  const images = product.featuredImage
    ? [product.featuredImage, ...product.images.filter((img) => img.url !== product.featuredImage?.url)]
    : product.images;

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productJsonLd(product, getSiteUrl())) }}
      />

      <section className="bg-white pt-8 pb-20 lg:pt-12 lg:pb-24">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10">
          <ProductGallery
            title={product.title}
            images={images}
            tone={scentTone(product.fragrance.scentFamily)}
            badge={product.badge}
            soldOut={!product.availableForSale}
          />
          <ProductInfo product={product} />
        </div>
      </section>

      <ProductScent product={product} />
      <ProductDetails product={product} />
      <ProductSpaces product={product} />
      <Suspense>
        <RelatedProducts product={product} />
      </Suspense>
    </main>
  );
}
