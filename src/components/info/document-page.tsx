import type { Metadata } from "next";

import { StoryContents } from "@/components/journal/story/story-contents";
import { slugify } from "@/lib/journal/schema";
import { isDraft, type InfoPage } from "@/lib/info/pages";

import { HelpStrip } from "./help-strip";
import { InfoHeader } from "./info-header";
import { RichBlocks } from "./rich-text";

export function infoMetadata(page: InfoPage, path: string): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: path },
    robots: isDraft(page) ? { index: false } : undefined,
  };
}

/** A policy: its sections in order, with a contents list that follows the reader. */
export function DocumentPage({ page }: { page: InfoPage }) {
  const sections = page.sections.map((section) => ({ ...section, id: slugify(section.heading) }));

  return (
    <main>
      <InfoHeader page={page} />
      <div className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-12 lg:px-10 lg:py-20">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <StoryContents title="On this page" headings={sections.map(({ id, heading }) => ({ id, text: heading }))} />
            </div>
          </aside>
          <div className="max-w-[42rem] lg:col-span-8">
            {sections.map((section) => (
              <section
                key={section.id}
                aria-labelledby={section.id}
                className="border-t border-primary-300/70 py-9 first:border-0 first:pt-0 last:pb-0"
              >
                <h2 id={section.id} className="scroll-mt-28 text-2xl font-light leading-tight tracking-[-0.03em] text-typography">
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-[1.75] text-typography/85">
                  <RichBlocks blocks={section.body} />
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
      <HelpStrip />
    </main>
  );
}
