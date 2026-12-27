import { describe, expect, it } from "vitest";

import { MOCK_ARTICLES } from "./mock-articles";
import { parseStory, parseStoryBody, storyText } from "./story";

const json = (html: string) => JSON.stringify(parseStoryBody(html).nodes);

describe("parseStoryBody", () => {
  it("drops scripts, styles and embeds with their contents, and all other attributes", () => {
    const html = `<p onclick="x()" style="color:red">Hi<script>alert(1)</script></p><style>p{}</style><iframe src="https://a.b"></iframe>`;
    expect(parseStoryBody(html).nodes).toEqual([{ tag: "p", children: ["Hi"] }]);
  });

  it.each(["javascript:alert(1)", " JaVa\nScript:alert(1)", "data:text/html,x", "vbscript:x"])(
    "keeps the words but not the link for %j",
    (href) => {
      expect(parseStoryBody(`<p><a href="${href}">read</a></p>`).nodes).toEqual([
        { tag: "p", children: ["read"] },
      ]);
    },
  );

  it("keeps site, anchor, web and email links", () => {
    const hrefs = ["/shop?space=cars", "#care", "https://example.com/a", "mailto:hi@example.com"];
    const [p] = parseStoryBody(`<p>${hrefs.map((h) => `<a href="${h}">x</a>`).join("")}</p>`).nodes;
    expect(typeof p === "object" && p.children.map((c) => typeof c === "object" && c.href)).toEqual(hrefs);
  });

  it("keeps https images with their size, including protocol-relative ones", () => {
    expect(json(`<img src="//cdn.shopify.com/a.jpg" alt=" A bag " width="800" height="auto">`)).toBe(
      JSON.stringify([
        { tag: "img", children: [], image: { src: "https://cdn.shopify.com/a.jpg", alt: "A bag", width: 800, height: null } },
      ]),
    );
    expect(parseStoryBody(`<img src="http://a.b/c.jpg"><img src="data:image/png;base64,x"><img>`).nodes).toEqual([]);
  });

  it("starts headings at h2 and gives repeats their own anchors", () => {
    const { nodes, headings } = parseStoryBody("<h1>Care</h1><h2>Care</h2><h5>Small</h5><h2>***</h2>");
    expect(nodes.map((n) => typeof n === "object" && [n.tag, n.id])).toEqual([
      ["h2", "care"], ["h2", "care-2"], ["h3", "small"], ["h2", "section"],
    ]);
    expect(headings.map((h) => h.id)).toEqual(["care", "care-2", "section"]);
  });

  it("unwraps containers, wraps loose text and drops empty paragraphs", () => {
    const { nodes } = parseStoryBody("<div>Loose <b>bold</b><p>Para</p><p>&nbsp;</p><p><br></p></div>");
    expect(nodes).toEqual([
      { tag: "p", children: ["Loose ", { tag: "strong", children: ["bold"] }] },
      { tag: "p", children: ["Para"] },
    ]);
  });

  it("handles an empty body", () => {
    expect(parseStoryBody("")).toEqual({ nodes: [], headings: [] });
  });
});

describe("parseStory", () => {
  it("accepts every sample story, each with a real body", () => {
    for (const raw of MOCK_ARTICLES) {
      expect(storyText(parseStory(raw).body.nodes).length).toBeGreaterThan(400);
    }
  });

  it("uses the search listing when set, else the title and excerpt", () => {
    const raw = MOCK_ARTICLES[0] as Record<string, unknown>;
    const plain = parseStory({ ...raw, seo: null });
    expect(plain.seo).toEqual({ title: plain.title, description: plain.excerpt });
    expect(parseStory({ ...raw, seo: { title: "T", description: " " } }).seo).toEqual({
      title: "T",
      description: plain.excerpt,
    });
  });
});
