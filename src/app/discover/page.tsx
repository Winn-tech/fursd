import type { Metadata } from "next";

import { AskAssistant } from "@/components/discover/ask-assistant";
import { DiscoverHero } from "@/components/discover/discover-hero";
import { DiscoverProducts } from "@/components/discover/discover-products";
import { HowToUse } from "@/components/discover/how-to-use";
import { ScentCare } from "@/components/discover/scent-care";
import { ScentFamilies } from "@/components/discover/scent-families";
import { ScentFinder } from "@/components/discover/scent-finder";
import { Newsletter } from "@/components/home/newsletter/newsletter";

export const metadata: Metadata = {
  title: "Discover your scent",
  description:
    "Find the FURSD fragrance bag for your space: a two-question scent finder, the six scent families, placement and care guides, and a scent assistant.",
};

/**
 * Discover: help for choosing a bag. Each section is its own component under
 * src/components/discover/. The menu links to #finder, #families,
 * #how-to-use and #care.
 */
export default function DiscoverPage() {
  return (
    <main>
      <DiscoverHero />
      <ScentFinder />
      <ScentFamilies />
      <DiscoverProducts />
      <HowToUse />
      <AskAssistant />
      <ScentCare />
      <Newsletter />
    </main>
  );
}
