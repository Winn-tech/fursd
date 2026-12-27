import type { Story } from "./journal/story";
import type { Product } from "./shopify/schema";

/** schema.org Product JSON-LD, so search engines can show price and stock. */
export function productJsonLd(product: Product, siteUrl: string) {
  const url = `${siteUrl}/products/${product.handle}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((image) => image.url),
    brand: { "@type": "Brand", name: product.vendor },
    url,
    // Only real review-app data reaches here; products without it omit this.
    ...(product.rating && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating.value,
        bestRating: product.rating.scaleMax,
        reviewCount: product.rating.count,
      },
    }),
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      name: `${product.title} ${variant.title}`,
      price: variant.price.amount,
      priceCurrency: variant.price.currencyCode,
      availability: variant.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url,
    })),
  };
}

/** schema.org BlogPosting JSON-LD for a Journal story. */
export function storyJsonLd(story: Story, siteUrl: string) {
  const publisher = { "@type": "Organization", name: "FURSD", url: siteUrl, logo: `${siteUrl}/logo.png` };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: story.title,
    description: story.seo.description,
    datePublished: story.publishedAt,
    mainEntityOfPage: `${siteUrl}/journal/${story.handle}`,
    ...(story.image && { image: [story.image.url] }),
    ...(story.category && { articleSection: story.category.title }),
    author: story.author ? { "@type": "Person", name: story.author } : publisher,
    publisher,
  };
}

/** Serialise JSON-LD for a <script> tag without allowing "</script>" breakouts. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
