import type { Metadata } from "next";

import { JournalAdvert } from "@/components/journal/journal-advert";
import { JournalChapters } from "@/components/journal/journal-chapters";
import { JournalColophon } from "@/components/journal/journal-colophon";
import { JournalContents } from "@/components/journal/journal-contents";
import { JournalEmpty } from "@/components/journal/journal-empty";
import { JournalMasthead } from "@/components/journal/journal-masthead";
import { ScentWords } from "@/components/journal/scent-words";
import { NewsletterModal } from "@/components/newsletter/newsletter-modal";
import { groupIntoChapters, seasonLabel } from "@/lib/journal/edition";
import { getLatestArticles } from "@/lib/journal/get-articles";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "The FURSD Journal: home fragrance guides, rituals and notes from the studio on bringing lasting freshness to every space.",
};

/**
 * The Journal, set as a printed edition. Each section is its own component
 * under src/components/journal/.
 */
export default async function JournalPage() {
  const articles = await getLatestArticles(50);

  if (articles.length === 0) {
    return (
      <main>
        <JournalEmpty />
      </main>
    );
  }

  const chapters = groupIntoChapters(articles);
  const [cover] = articles;

  return (
    <main>
      <JournalMasthead cover={cover} storyCount={articles.length} chapterCount={chapters.length} />
      <JournalContents chapters={chapters} />
      <ScentWords />
      <JournalChapters chapters={chapters} interlude={<JournalAdvert />} />
      <JournalColophon edition={seasonLabel(cover.publishedAt)} />
      <NewsletterModal />
    </main>
  );
}
