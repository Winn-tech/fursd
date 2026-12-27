import { describe, expect, it } from "vitest";

import { isDraft, PRIVACY, SHIPPING_RETURNS, TERMS, type InfoPage } from "./pages";
import { completeText, parseRichText } from "./rich-text";

const details = {
  returnWindow: { value: "30 days", ask: "return period" },
  email: { value: "hello@example.com", ask: "email" },
  refundTime: { value: " ", ask: "refund time" },
};

describe("parseRichText", () => {
  it("fills in details and links", () => {
    expect(parseRichText("Return within {returnWindow}. [Ask us](/contact) or {email}.", details)).toEqual([
      { type: "text", text: "Return within " },
      { type: "text", text: "30 days" },
      { type: "text", text: ". " },
      { type: "link", text: "Ask us", href: "/contact" },
      { type: "text", text: " or " },
      { type: "link", text: "hello@example.com", href: "mailto:hello@example.com" },
      { type: "text", text: "." },
    ]);
  });

  it("marks details nobody has filled in", () => {
    expect(parseRichText("{refundTime}", details)).toEqual([{ type: "missing", ask: "refund time" }]);
  });

  it("leaves braces alone when reading links only", () => {
    expect(parseRichText("{returnWindow} [Ask](/contact)", null)).toEqual([
      { type: "text", text: "{returnWindow} " },
      { type: "link", text: "Ask", href: "/contact" },
    ]);
  });

  it("only links to pages on this site", () => {
    expect(parseRichText("[Click](https://example.com)", details)).toEqual([
      { type: "text", text: "[Click](https://example.com)" },
    ]);
  });
});

it("quotes a fact only when all of it is known", () => {
  expect(completeText("Within {returnWindow}.", details)).toBe("Within 30 days.");
  expect(completeText("Within {returnWindow}, refunded in {refundTime}.", details)).toBe("");
});

it("keeps a page as a draft until its wording is approved and its details are real", () => {
  const page: InfoPage = { title: "", description: "", intro: "", sections: [], approved: true };
  expect(isDraft(page, false)).toBe(false);
  expect(isDraft(page, true)).toBe(true);
  expect(isDraft({ ...page, approved: false }, false)).toBe(true);
});

it.each([SHIPPING_RETURNS, PRIVACY, TERMS])("$title uses only known details", (page) => {
  const texts = [page.intro, ...page.sections.flatMap((s) => s.body.flat())];
  expect(() => texts.forEach((text) => parseRichText(text))).not.toThrow();
});
