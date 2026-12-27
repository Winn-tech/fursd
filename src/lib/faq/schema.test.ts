import { describe, expect, it } from "vitest";

import { SAMPLE_QUESTIONS } from "./sample-questions";
import { paragraphs, parseQuestion, QuestionInputSchema } from "./schema";

const entry = (fields: Record<string, string | null>) => ({
  id: "gid://shopify/Metaobject/1",
  fields: Object.entries({ question: "How?", answer: "Like this.", show_on_home: "true", ...fields }).map(
    ([key, value]) => ({ key, value }),
  ),
});

describe("parseQuestion", () => {
  it("reads where a question is shown, and its place in the list", () => {
    expect(parseQuestion(entry({ show_on_about: "false", sort_order: "3" }))).toMatchObject({
      places: ["home"],
      sortOrder: 3,
    });
  });

  it("leaves out an entry without an answer", () => {
    expect(parseQuestion(entry({ answer: null }))).toBeNull();
  });
});

describe("answers", () => {
  it.each(["[Site](https://example.com)", "[Site](//example.com)", "[Bad](javascript:alert(1))"])(
    "refuses the link %s",
    (answer) => {
      expect(QuestionInputSchema.safeParse({ question: "Q", answer, places: [] }).success).toBe(false);
    },
  );

  it("splits paragraphs at blank lines", () => {
    expect(paragraphs("One\nline.\n\n\nTwo.")).toEqual(["One\nline.", "Two."]);
  });

  it("accepts every sample question", () => {
    for (const q of SAMPLE_QUESTIONS) expect(QuestionInputSchema.safeParse(q).success).toBe(true);
  });
});
