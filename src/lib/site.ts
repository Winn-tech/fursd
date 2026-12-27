/**
 * Site-wide brand content: navigation, footer links and socials.
 * All copy here is placeholder until FURSD's final wording is agreed.
 */

export type NavChild = { label: string; href: string; description: string };

export type NavLink = {
  label: string;
  href: string;
  /** Mega menu: small italic line, headline, and supporting sentence. */
  eyebrow: string;
  feature: string;
  description: string;
  /** Single italic word on the mega menu's dark card. */
  word: string;
  children: NavChild[];
};

export type FooterGroup = {
  heading: string;
  links: { label: string; href: string }[];
};

export type SocialNetwork = "instagram" | "tiktok" | "facebook";
export type SocialLink = { network: SocialNetwork; href: string };

export const SITE = {
  name: "FURSD",
  tagline: "Luxury fragrance bags, naturally scented for beautiful spaces.",
  signOff: "Beautiful spaces, naturally scented.",
  /** Add FURSD's real profiles here; the footer hides the section while empty. */
  socials: [] as SocialLink[],
};

/** Shop links filter by space; the ids match SPACES in lib/shopify/schema.ts. */
export const NAV_LINKS: NavLink[] = [
  {
    label: "Shop",
    href: "/shop",
    eyebrow: "The collection",
    feature: "Fragrance for every space",
    description:
      "Luxury fragrance bags for closets, drawers, dressers, cars and every corner of your home.",
    word: "fresh",
    children: [
      { label: "All fragrance bags", href: "/shop", description: "The full collection" },
      { label: "Closets", href: "/shop?space=closets", description: "Among clothes and linens" },
      { label: "Drawers & dressers", href: "/shop?space=drawers", description: "With folded essentials" },
      { label: "Cars", href: "/shop?space=cars", description: "Freshness for every journey" },
    ],
  },
  {
    label: "Discover",
    href: "/discover",
    eyebrow: "Find your scent",
    feature: "Choose the right scent for each space",
    description:
      "Scent families, where to place each bag, and how to keep the fragrance going.",
    word: "scent",
    children: [
      { label: "Find your scent", href: "/discover#finder", description: "A few questions, a few matches" },
      { label: "Scent families", href: "/discover#families", description: "Floral, fresh, woody, amber" },
      { label: "How to use", href: "/discover#how-to-use", description: "Where to place your bags" },
      { label: "Making scent last", href: "/discover#care", description: "Refresh and care tips" },
    ],
  },
  {
    label: "About",
    href: "/about",
    eyebrow: "Who we are",
    feature: "The story behind FURSD",
    description:
      "Where we started, how each bag is made, and what goes into every one.",
    word: "craft",
    children: [
      { label: "Our story", href: "/about#story", description: "The beginning" },
      { label: "Our craft", href: "/about#craft", description: "How each bag is made" },
      { label: "What's inside", href: "/about#ingredients", description: "What goes into every bag" },
    ],
  },
  {
    label: "Journal",
    href: "/journal",
    eyebrow: "Notes & stories",
    feature: "Read the latest from the journal",
    description:
      "Home fragrance guides, scent stories, and ideas for beautiful spaces.",
    word: "notes",
    children: [
      { label: "Latest stories", href: "/journal", description: "Fresh reads" },
      { label: "Home fragrance guides", href: "/journal#home-fragrance-guides", description: "Scenting every room" },
      { label: "Behind the scenes", href: "/journal#behind-the-scenes", description: "Inside the studio" },
    ],
  },
];

/** The footer's tag rail already links to each space, so Shop doesn't repeat them. */
export const FOOTER_GROUPS: FooterGroup[] = [
  {
    heading: "Shop",
    links: [
      { label: "All fragrance bags", href: "/shop" },
      { label: "Scent families", href: "/discover#families" },
      { label: "Find your scent", href: "/discover#finder" },
    ],
  },
  {
    heading: "Discover",
    links: [
      { label: "How to use", href: "/discover#how-to-use" },
      { label: "Making scent last", href: "/discover#care" },
      { label: "Journal", href: "/journal" },
    ],
  },
  {
    heading: "About",
    links: [
      { label: "Our story", href: "/about#story" },
      { label: "Our craft", href: "/about#craft" },
      { label: "What's inside", href: "/about#ingredients" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Shipping & returns", href: "/shipping-returns" },
      { label: "FAQ", href: "/about#faq" },
    ],
  },
];

export const LEGAL_LINKS = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of service", href: "/terms" },
];
