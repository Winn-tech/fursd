import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RelatedStories } from "@/components/journal/story/related-stories";
import { ShareStory } from "@/components/journal/story/share-story";
import { StoryBody } from "@/components/journal/story/story-body";
import { StoryContents } from "@/components/journal/story/story-contents";
import { StoryHeader } from "@/components/journal/story/story-header";
import { StoryShop } from "@/components/journal/story/story-shop";
import { Sachet } from "@/components/product/sachet";
import { numberStories, relatedStories } from "@/lib/journal/edition";
import { getLatestArticles, getStory } from "@/lib/journal/get-articles";
import { serializeJsonLd, storyJsonLd } from "@/lib/schema-org";
import { getSiteUrl } from "@/lib/shopify/config";

/**
 * Wait for the story rather than streaming it into a placeholder, so a missing
 * one answers with a real 404. Current stories are prerendered, so it's quick.
 */
export const instant = false;

/** As many stories as /journal shows, so story numbers match. */
const EDITION_SIZE = 50;

/**
 * Prerender the current edition at build time; other stories are rendered on
 * first request and then cached. Cache Components needs at least one entry,
 * so an empty Journal gets a placeholder, which renders as "not found".
 */
export async function generateStaticParams() {
  const articles = await getLatestArticles(EDITION_SIZE);
  return articles.length > 0 ? articles.map(({ handle }) => ({ handle })) : [{ handle: "none-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/journal/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const story = await getStory(handle);
  if (!story) return { title: "Story not found" };

  const url = `/journal/${story.handle}`;
  return {
    title: story.seo.title,
    description: story.seo.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: story.seo.title,
      description: story.seo.description,
      url,
      publishedTime: story.publishedAt,
      images: story.image ? [{ url: story.image.url, alt: story.image.altText ?? story.title }] : undefined,
    },
  };
}

/** One Journal story. Each part is its own component under src/components/journal/story/. */
export default async function StoryPage({ params }: PageProps<"/journal/[handle]">) {
  const { handle } = await params;
  const [story, articles] = await Promise.all([getStory(handle), getLatestArticles(EDITION_SIZE)]);
  if (!story) notFound();

  const number = numberStories(articles).find(({ article }) => article.handle === handle)?.number ?? 0;

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(storyJsonLd(story, getSiteUrl())) }}
      />

      <article>
        <StoryHeader story={story} number={number} />
        <div className="story-track bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-12 lg:px-10 lg:py-20">
            <aside className="lg:col-span-4 xl:col-span-3">
              <div className="relative lg:sticky lg:top-28 lg:pl-10">
                {/* A bag lowered down its cord as the story is read */}
                <div aria-hidden="true" className="absolute inset-y-0 left-3 hidden w-px bg-primary-300 lg:block">
                  <div className="story-bag absolute bottom-12 top-0 hidden">
                    <Sachet className="h-14 w-auto max-w-none -translate-x-1/2" />
                  </div>
                </div>
                {story.body.headings.length > 1 && (
                  <div className="mb-6">
                    <StoryContents headings={story.body.headings} />
                  </div>
                )}
                <ShareStory title={story.title} />
              </div>
            </aside>
            <div className="max-w-[42rem] lg:col-span-8">
              <StoryBody nodes={story.body.nodes} />
            </div>
          </div>
        </div>
      </article>

      <StoryShop story={story} />
      <RelatedStories stories={relatedStories(articles, story)} />
    </main>
  );
}
