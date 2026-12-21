/**
 * Placeholder Journal data in the exact Storefront API shape, used until a
 * Shopify store is connected. The categories stand in for the ones the admin
 * will create, and the stories for the ones the admin will publish.
 */

/** Admin-created categories (metaobjects of type fursd_journal_category). */
export const MOCK_CATEGORIES = {
  guides: category("home-fragrance-guides", "Home fragrance guides", 1,
    "Where to place a bag, how to use it, and how to make a scent last."),
  scents: category("scent-stories", "Scent stories", 2,
    "The notes behind our fragrances, and the memories they carry."),
  studio: category("behind-the-scenes", "Behind the scenes", 3,
    "Inside the FURSD studio, from the linen to the hand-tied ribbon."),
  rituals: category("rituals", "Rituals", 4,
    "Small, slow habits for a home that feels cared for."),
};

function category(handle: string, title: string, sortOrder: number, description: string) {
  return {
    handle,
    fields: [
      { key: "title", value: title },
      { key: "description", value: description },
      { key: "sort_order", value: String(sortOrder) },
    ],
  };
}

type MockStory = {
  handle: string;
  title: string;
  excerpt: string;
  /** Repeated to give the story a realistic length for its reading time. */
  body: string;
  paragraphs: number;
  publishedAt: string;
  category: keyof typeof MOCK_CATEGORIES;
};

function buildArticle(story: MockStory) {
  return {
    handle: story.handle,
    title: story.title,
    excerpt: story.excerpt,
    content: Array.from({ length: story.paragraphs }, () => story.body.repeat(12)).join("\n\n"),
    publishedAt: story.publishedAt,
    tags: [],
    image: null,
    authorV2: { name: "FURSD Studio" },
    category: { reference: MOCK_CATEGORIES[story.category] },
  };
}

export const MOCK_ARTICLES: unknown[] = [
  buildArticle({
    handle: "how-to-keep-a-closet-smelling-fresh",
    title: "How to keep a closet smelling fresh all season",
    excerpt:
      "Where to hang a fragrance bag, how many to use, and the small habits that keep clothes and linens smelling clean between washes.",
    body: "A closet is a small, still space, which is exactly why scent lingers there so well. ",
    paragraphs: 5,
    publishedAt: "2026-12-12T09:00:00Z",
    category: "guides",
  }),
  buildArticle({
    handle: "a-fragrance-bag-for-every-room",
    title: "A fragrance bag for every room",
    excerpt:
      "From the dresser drawer to the car, a room-by-room guide to choosing the right scent for each space.",
    body: "Every room asks for something a little different from a scent. ",
    paragraphs: 3,
    publishedAt: "2026-12-04T09:00:00Z",
    category: "scents",
  }),
  buildArticle({
    handle: "inside-the-studio-how-a-bag-is-made",
    title: "Inside the studio: how a FURSD bag is made",
    excerpt: "A look at the linen, the filling and the hand-tied ribbon behind every bag we make.",
    body: "Each bag starts as a length of natural linen, cut and stitched by hand. ",
    paragraphs: 3,
    publishedAt: "2026-11-27T09:00:00Z",
    category: "studio",
  }),
  buildArticle({
    handle: "the-sunday-linen-ritual",
    title: "The Sunday linen ritual",
    excerpt:
      "Fresh sheets, an open window and a fragrance bag tucked between the pillowcases: a slow start to the week.",
    body: "There is a particular calm in folding clean linen on a quiet morning. ",
    paragraphs: 2,
    publishedAt: "2026-11-20T09:00:00Z",
    category: "rituals",
  }),
  buildArticle({
    handle: "scenting-your-car-the-right-way",
    title: "Scenting your car the right way",
    excerpt:
      "Why a soft, natural scent beats an overpowering one on the road, and where a bag works best in the car.",
    body: "A car is the smallest room you spend time in, so a little scent goes a long way. ",
    paragraphs: 3,
    publishedAt: "2026-11-13T09:00:00Z",
    category: "guides",
  }),
  buildArticle({
    handle: "notes-on-cedarwood",
    title: "Notes on cedarwood",
    excerpt:
      "The warm, pencil-shaving softness of cedar, and why it has kept closets fresh for generations.",
    body: "Cedarwood has a dry, gentle warmth that settles beautifully into fabric. ",
    paragraphs: 2,
    publishedAt: "2026-11-06T09:00:00Z",
    category: "scents",
  }),
  buildArticle({
    handle: "choosing-our-linen",
    title: "Choosing our linen",
    excerpt: "Why we chose natural linen for every bag, and what it does for the way a scent travels.",
    body: "Linen breathes, which lets a scent drift out slowly rather than all at once. ",
    paragraphs: 2,
    publishedAt: "2026-10-30T09:00:00Z",
    category: "studio",
  }),
  buildArticle({
    handle: "making-a-scent-last-longer",
    title: "Making a scent last longer",
    excerpt:
      "A gentle squeeze, the right spot and a little patience: simple ways to keep a bag smelling its best.",
    body: "Scent fades fastest in warm, open, sunny places, and lasts longest in cool, closed ones. ",
    paragraphs: 3,
    publishedAt: "2026-10-23T09:00:00Z",
    category: "guides",
  }),
];
