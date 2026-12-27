import type { Metadata } from "next";

import { AboutClosing } from "@/components/about/about-closing";
import { AboutHero } from "@/components/about/about-hero";
import { OurCraft } from "@/components/about/our-craft";
import { OurPhilosophy } from "@/components/about/our-philosophy";
import { OurStory } from "@/components/about/our-story";
import { WhatsInside } from "@/components/about/whats-inside";
import { FaqSection } from "@/components/faq/faq-section";

export const metadata: Metadata = {
  title: "About",
  description:
    "About FURSD: naturally scented luxury fragrance bags for closets, drawers, dressers, cars and every corner of the home.",
};

/** About page. Each section is its own component under src/components/about/. */
export default function AboutPage() {
  return (
    <main>
      <AboutHero />
      <OurStory />
      <OurPhilosophy />
      <OurCraft />
      <WhatsInside />
      <FaqSection place="about" />
      <AboutClosing />
    </main>
  );
}
