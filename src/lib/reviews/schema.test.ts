import { describe, expect, it } from "vitest";

import { MOCK_TESTIMONIALS } from "./mock-testimonials";
import { overallRating, parseTestimonial } from "./schema";

const entry = (fields: Record<string, string | null>, reference?: unknown) => ({
  handle: "review-1",
  fields: Object.entries(fields).map(([key, value]) => ({
    key,
    value,
    ...(key === "product" ? { reference } : {}),
  })),
});

describe("parseTestimonial", () => {
  it("accepts every sample review", () => {
    expect(MOCK_TESTIMONIALS.every((t) => parseTestimonial(t) !== null)).toBe(true);
  });

  it("reads all fields, including the reviewed product", () => {
    const review = parseTestimonial(
      entry(
        { quote: "  Lovely. ", author: "Amara O.", location: "Austin, TX", rating: "5", product: "gid" },
        { handle: "cedar-and-linen", title: "Cedar & Linen" },
      ),
    );
    expect(review).toEqual({
      id: "review-1",
      quote: "Lovely.",
      author: "Amara O.",
      location: "Austin, TX",
      rating: 5,
      product: { handle: "cedar-and-linen", title: "Cedar & Linen" },
    });
  });

  it("keeps a review whose optional fields are empty or invalid", () => {
    const review = parseTestimonial(entry({ quote: "Lovely.", author: "Amara", rating: "4.5", location: "" }));
    expect(review).toMatchObject({ location: null, rating: null, product: null });
  });

  it("leaves out a review without a quote or author, or with a rating out of range", () => {
    expect(parseTestimonial(entry({ quote: "", author: "Amara" }))).toBeNull();
    expect(parseTestimonial(entry({ quote: "Lovely." }))).toBeNull();
    expect(parseTestimonial(entry({ quote: "Lovely.", author: "A", rating: "9" }))).toBeNull();
    expect(parseTestimonial(entry({ quote: "x".repeat(401), author: "A" }))).toBeNull();
    expect(parseTestimonial(null)).toBeNull();
  });
});

describe("overallRating", () => {
  it("weights each product by its number of reviews, on a five-star scale", () => {
    expect(
      overallRating([
        { rating: { value: 5, scaleMax: 5, count: 3 } },
        { rating: { value: 8, scaleMax: 10, count: 1 } },
        { rating: null },
      ]),
    ).toEqual({ value: 4.8, scaleMax: 5, count: 4 });
  });

  it("is null when nothing has been reviewed", () => {
    expect(overallRating([{ rating: null }])).toBeNull();
  });
});
