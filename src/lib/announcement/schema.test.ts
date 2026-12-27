import { describe, expect, it } from "vitest";

import { contrastRatio, parseAnnouncementMetaobject, toAnnouncementMetaobject } from "./schema";

type Fields = Record<string, string | null>;

const entry = (overrides: Fields = {}) => ({
  fields: Object.entries({
    is_active: "true",
    content: "Free gift wrapping this week",
    link: "/products/noir-ambre",
    speed: "40",
    background: "#111111",
    text_color: "#F5F0E8",
    direction: "left",
    ...overrides,
  }).map(([key, value]) => ({ key, value })),
});

describe("parseAnnouncementMetaobject", () => {
  it("returns the public announcement for an active entry", () => {
    expect(parseAnnouncementMetaobject(entry())).toEqual({
      content: "Free gift wrapping this week",
      link: "/products/noir-ambre",
      speed: 40,
      background: "#111111",
      textColor: "#F5F0E8",
      direction: "left",
    });
  });

  it("returns null when there is no entry", () => {
    expect(parseAnnouncementMetaobject(null)).toBeNull();
  });

  it("returns null when switched off, even with invalid settings", () => {
    expect(
      parseAnnouncementMetaobject(entry({ is_active: "false", content: "" })),
    ).toBeNull();
  });

  it("fills defaults for optional settings left empty", () => {
    const result = parseAnnouncementMetaobject(
      entry({
        link: null,
        speed: null,
        background: null,
        text_color: null,
        direction: null,
      }),
    );
    expect(result).toMatchObject({
      link: null,
      speed: 40,
      background: "#6C502D",
      textColor: "#F8F5EF",
      direction: "left",
    });
  });

  it("accepts direction in any letter case", () => {
    expect(parseAnnouncementMetaobject(entry({ direction: "Right" }))?.direction)
      .toBe("right");
  });

  it("accepts a secure external link", () => {
    expect(
      parseAnnouncementMetaobject(entry({ link: "https://example.com/sale" }))
        ?.link,
    ).toBe("https://example.com/sale");
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,hi",
    "http://example.com",
    "//evil.example",
  ])("rejects the unsafe link %s", (link) => {
    expect(() => parseAnnouncementMetaobject(entry({ link }))).toThrow();
  });

  it.each([
    ["an empty message", { content: "  " }],
    ["a colour name instead of hex", { background: "black" }],
    ["a speed below 10 seconds", { speed: "5" }],
    ["an unknown direction", { direction: "up" }],
  ])("rejects %s", (_, overrides) => {
    expect(() => parseAnnouncementMetaobject(entry(overrides))).toThrow();
  });
});

describe("toAnnouncementMetaobject", () => {
  const saved = {
    isActive: true,
    content: "Gift sets are here",
    link: null,
    speed: 30,
    background: "#1F160C",
    textColor: "#E9DDC9",
    direction: "right" as const,
  };

  it("is read back unchanged", () => {
    const { isActive, ...visible } = saved;
    expect(isActive).toBe(true);
    expect(parseAnnouncementMetaobject(toAnnouncementMetaobject(saved))).toEqual(visible);
  });

  it("hides the bar when switched off", () => {
    expect(parseAnnouncementMetaobject(toAnnouncementMetaobject({ ...saved, isActive: false }))).toBeNull();
  });
});

it("measures contrast between two colours", () => {
  expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21);
  expect(contrastRatio("#6C502D", "#6C502D")).toBeCloseTo(1);
});
