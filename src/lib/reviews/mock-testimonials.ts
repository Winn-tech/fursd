import type { RawTestimonial } from "./schema";

/**
 * SAMPLE reviews, used only until a Shopify store is connected. The homepage
 * labels them "Sample reviews" so they can never pass for real customers.
 * Real reviews are created by the admin as `fursd_testimonial` entries.
 */
const sample = (
  handle: string,
  quote: string,
  author: string,
  location: string,
  rating: string,
  product: { handle: string; title: string },
): RawTestimonial => ({
  handle,
  fields: [
    { key: "quote", value: quote },
    { key: "author", value: author },
    { key: "location", value: location },
    { key: "rating", value: rating },
    { key: "product", value: null, reference: product },
  ],
});

export const MOCK_TESTIMONIALS: RawTestimonial[] = [
  sample(
    "sample-1",
    "I opened the wardrobe this morning and the whole room smelled like clean linen. It's the first thing guests notice.",
    "Sample customer",
    "Sample city",
    "5",
    { handle: "cedar-and-linen", title: "Cedar & Linen" },
  ),
  sample(
    "sample-2",
    "One in each drawer and my folded sweaters come out smelling soft and calm, never heavy.",
    "Sample customer",
    "Sample city",
    "5",
    { handle: "lavender-dusk", title: "Lavender Dusk" },
  ),
  sample(
    "sample-3",
    "It hangs from the mirror and the car finally smells fresh without that sharp, artificial edge.",
    "Sample customer",
    "Sample city",
    "4",
    { handle: "citrus-grove", title: "Citrus Grove" },
  ),
];
