import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BackLink } from "@/components/admin/back-link";
import { StoryPill } from "@/components/admin/story-pill";
import { StoryBody } from "@/components/journal/story/story-body";
import { StoryHeader } from "@/components/journal/story/story-header";
import { toStorefrontArticle } from "@/lib/admin/journal-schema";
import { getAdminStory, getCategory } from "@/lib/admin/journal-store";
import { requireAdmin } from "@/lib/admin/session";
import { parseStory } from "@/lib/journal/story";

import { LoadingPanel } from "../../../loading-panel";

export const metadata: Metadata = { title: "Preview" };

/** The saved story drawn by the storefront's own components, drafts included. */
async function Preview({ params }: PageProps<"/admin/journal/[id]/preview">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^\d{1,20}$/.test(id)) notFound();
  const saved = await getAdminStory(`gid://shopify/Article/${id}`);
  if (!saved) notFound();

  const category = saved.categoryHandle ? await getCategory(saved.categoryHandle) : null;
  const story = parseStory(toStorefrontArticle(saved, category, new Date()));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink href={`/admin/journal/${id}`}>Edit story</BackLink>
        <p className="flex items-center gap-2 text-sm text-typography/65">
          Preview of the saved version <StoryPill state={saved.state} />
        </p>
      </div>
      <article className="overflow-hidden rounded-2xl border border-primary-700/10 bg-white">
        <StoryHeader story={story} number={1} />
        <div className="mx-auto max-w-[45rem] px-6 py-12 lg:py-16">
          {story.body.nodes.length > 0 ? (
            <StoryBody nodes={story.body.nodes} />
          ) : (
            <p className="text-sm text-typography/65">Nothing written yet.</p>
          )}
        </div>
      </article>
    </div>
  );
}

export default function PreviewPage(props: PageProps<"/admin/journal/[id]/preview">) {
  return (
    <Suspense fallback={<LoadingPanel />}>
      <Preview {...props} />
    </Suspense>
  );
}
