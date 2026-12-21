import { describe, expect, it } from "vitest";

import { splitLinks } from "./links";
import { buildSystemPrompt } from "./system-prompt";

describe("splitLinks", () => {
  it("turns product, shop and Journal links into links", () => {
    expect(
      splitLinks("Try [Cedar & Linen](/products/cedar-and-linen), see [car bags](/shop?space=cars) or [the guide](/journal#home-fragrance-guides)."),
    ).toEqual([
      { type: "text", text: "Try " },
      { type: "link", label: "Cedar & Linen", href: "/products/cedar-and-linen" },
      { type: "text", text: ", see " },
      { type: "link", label: "car bags", href: "/shop?space=cars" },
      { type: "text", text: " or " },
      { type: "link", label: "the guide", href: "/journal#home-fragrance-guides" },
      { type: "text", text: "." },
    ]);
  });

  it("leaves outside and unknown links as plain text", () => {
    for (const text of [
      "[click](https://evil.example)",
      "[x](//evil.example/products/a)",
      "[x](/admin)",
      "[x](/shop?space=garage)",
      "[x](/products/Bad_Handle)",
      "[x](javascript:alert(1))",
    ]) {
      expect(splitLinks(text)).toEqual([{ type: "text", text }]);
    }
  });

  it("handles text with no links", () => {
    expect(splitLinks("Hello")).toEqual([{ type: "text", text: "Hello" }]);
    expect(splitLinks("")).toEqual([]);
  });
});

describe("buildSystemPrompt", () => {
  it("includes the catalogue and says when facts are missing", () => {
    const prompt = buildSystemPrompt("- Cedar & Linen | link: /products/cedar-and-linen", "");
    expect(prompt).toContain("/products/cedar-and-linen");
    expect(prompt).toContain("None provided yet.");
    expect(prompt).toContain("No stories are published yet.");
  });

  it("tells the model not to recommend anything when the catalogue is empty", () => {
    expect(buildSystemPrompt("", "")).toContain("Do not recommend any specific products.");
  });
});
