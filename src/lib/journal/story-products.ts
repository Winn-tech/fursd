import { SPACES, type Product } from "../shopify/schema";
import { storyText, type Story, type StoryNode } from "./story";

function links(nodes: StoryNode[]): string[] {
  return nodes.flatMap((node) =>
    typeof node === "string" ? [] : [...(node.href ? [node.href] : []), ...links(node.children)],
  );
}

/**
 * The bags to offer beside a story, best match first: ones the story links to,
 * then ones for a space it links to, then ones whose scent notes it mentions.
 * Sold-out bags are left out.
 */
export function productsForStory(story: Story, products: Product[], max = 3): Product[] {
  const hrefs = links(story.body.nodes).map((href) => new URL(href, "https://fursd.invalid"));
  const linkedHandles = new Set(hrefs.map((url) => url.pathname.match(/^\/products\/([^/]+)/)?.[1]));
  const linkedSpaces = SPACES.filter((space) =>
    hrefs.some((url) => url.pathname === "/shop" && url.searchParams.get("space") === space),
  );
  const text = `${story.title} ${storyText(story.body.nodes)}`.toLowerCase();

  const score = ({ handle, fragrance }: Product) =>
    (linkedHandles.has(handle) ? 100 : 0) +
    (linkedSpaces.some((space) => fragrance.spaces.includes(space)) ? 10 : 0) +
    fragrance.notes.filter((note) => text.includes(note.toLowerCase())).length;

  return products
    .filter((product) => product.availableForSale)
    .map((product) => ({ product, score: score(product) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((entry) => entry.product);
}
